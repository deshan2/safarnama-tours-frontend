"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLanguage } from "@/context/language-context";

export type Currency = "PKR" | "USD" | "AED" | "EUR";

type ExchangeRates = Record<Currency, number>;

type CachedRates = {
  rates: ExchangeRates;
  timestamp: number;
};

type ApiResponse = {
  result?: string;
  rates?: Record<string, number>;
};

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatCurrency: (amountPKR: number) => string;
  rates: ExchangeRates;
  ratesLoading: boolean;
  ratesAvailable: boolean;
  ratesUpdatedAt: string | null;
};

const STORAGE_KEY = "safarnama-currency";
const RATES_CACHE_KEY = "safarnama-exchange-rates";
const CACHE_DURATION = 20 * 60 * 60 * 1000;

// Indicative frontend fallback rates. Live rates replace these when the exchange-rate
// endpoint is reachable; cached live rates are preferred on subsequent visits.
const DEFAULT_RATES: ExchangeRates = {
  PKR: 1,
  USD: 1 / 280,
  AED: 1 / 76,
  EUR: 1 / 300,
};

const currencyLocales: Record<Currency, string> = {
  PKR: "en-PK",
  USD: "en-US",
  AED: "en-AE",
  EUR: "en-IE",
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function isValidRates(value: unknown): value is ExchangeRates {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Record<string, unknown>;

  return (
    candidate.PKR === 1 &&
    typeof candidate.USD === "number" &&
    Number.isFinite(candidate.USD) &&
    candidate.USD > 0 &&
    typeof candidate.AED === "number" &&
    Number.isFinite(candidate.AED) &&
    candidate.AED > 0 &&
    typeof candidate.EUR === "number" &&
    Number.isFinite(candidate.EUR) &&
    candidate.EUR > 0
  );
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const [currency, setCurrencyState] = useState<Currency>("PKR");
  const [rates, setRates] = useState<ExchangeRates>(DEFAULT_RATES);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesAvailable, setRatesAvailable] = useState(true);
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedCurrency = window.localStorage.getItem(STORAGE_KEY);

    if (
      savedCurrency === "PKR" ||
      savedCurrency === "USD" ||
      savedCurrency === "AED" ||
      savedCurrency === "EUR"
    ) {
      setCurrencyState(savedCurrency);
    }

    const cached = window.localStorage.getItem(RATES_CACHE_KEY);

    if (cached) {
      try {
        const parsed = JSON.parse(cached) as CachedRates;

        if (
          isValidRates(parsed.rates) &&
          Number.isFinite(parsed.timestamp) &&
          parsed.timestamp > 0 &&
          parsed.timestamp <= Date.now()
        ) {
          setRates(parsed.rates);
          setRatesAvailable(true);
          setRatesUpdatedAt(new Date(parsed.timestamp).toISOString());
        } else {
          window.localStorage.removeItem(RATES_CACHE_KEY);
        }
      } catch {
        window.localStorage.removeItem(RATES_CACHE_KEY);
      }
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(STORAGE_KEY, currency);
    }
  }, [currency, ready]);

  useEffect(() => {
    if (!ready) return;

    let cancelled = false;

    async function loadRates() {
      const cached = window.localStorage.getItem(RATES_CACHE_KEY);

      if (cached) {
        try {
          const parsed = JSON.parse(cached) as CachedRates;
          const isFresh =
            isValidRates(parsed.rates) &&
            Number.isFinite(parsed.timestamp) &&
            parsed.timestamp > 0 &&
            parsed.timestamp <= Date.now() &&
            Date.now() - parsed.timestamp < CACHE_DURATION;

          if (isFresh) {
            if (!cancelled) {
              setRates(parsed.rates);
              setRatesAvailable(true);
              setRatesUpdatedAt(new Date(parsed.timestamp).toISOString());
              setRatesLoading(false);
            }
            return;
          }
        } catch {
          window.localStorage.removeItem(RATES_CACHE_KEY);
        }
      }

      try {
        const response = await fetch(
          "https://open.er-api.com/v6/latest/PKR",
          { cache: "no-store" },
        );

        if (!response.ok) {
          throw new Error("Exchange rate request failed");
        }

        const data = (await response.json()) as ApiResponse;

        if (
          data.result !== "success" ||
          !data.rates ||
          !["USD", "AED", "EUR"].every(
            (code) =>
              typeof data.rates?.[code] === "number" &&
              Number.isFinite(data.rates[code]) &&
              data.rates[code] > 0,
          )
        ) {
          throw new Error("Invalid exchange rate response");
        }

        const nextRates: ExchangeRates = {
          PKR: 1,
          USD: data.rates.USD,
          AED: data.rates.AED,
          EUR: data.rates.EUR,
        };

        const timestamp = Date.now();

        if (!cancelled) {
          setRates(nextRates);
          setRatesAvailable(true);
          setRatesUpdatedAt(new Date(timestamp).toISOString());

          window.localStorage.setItem(
            RATES_CACHE_KEY,
            JSON.stringify({
              rates: nextRates,
              timestamp,
            } satisfies CachedRates),
          );
        }
      } catch (error) {
        console.error("Unable to update exchange rates:", error);
      } finally {
        if (!cancelled) {
          setRatesLoading(false);
        }
      }
    }

    void loadRates();

    return () => {
      cancelled = true;
    };
  }, [ready]);

  const setCurrency = useCallback((nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
  }, []);

  const formatCurrency = useCallback(
    (amountPKR: number) => {
      const canConvert =
        currency === "PKR" || (ratesAvailable && rates[currency] > 0);

      const displayCurrency = canConvert ? currency : "PKR";
      const convertedAmount =
        displayCurrency === "PKR"
          ? amountPKR
          : amountPKR * rates[displayCurrency];

      const numberLocale = language === "ur" ? "ur-PK" : language === "ar" ? "ar" : currencyLocales[displayCurrency];

      return new Intl.NumberFormat(numberLocale, {
        style: "currency",
        currency: displayCurrency,
        currencyDisplay: "code",
        maximumFractionDigits: displayCurrency === "PKR" ? 0 : 2,
      }).format(convertedAmount);
    },
    [currency, language, rates, ratesAvailable],
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      formatCurrency,
      rates,
      ratesLoading,
      ratesAvailable,
      ratesUpdatedAt,
    }),
    [
      currency,
      setCurrency,
      formatCurrency,
      rates,
      ratesLoading,
      ratesAvailable,
      ratesUpdatedAt,
    ],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrencyContext() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error(
      "useCurrencyContext must be used inside CurrencyProvider",
    );
  }

  return context;
}
