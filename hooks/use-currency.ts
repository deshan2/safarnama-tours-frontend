"use client";

import { useCurrencyContext } from "@/context/currency-context";

export function useCurrency() {
  return useCurrencyContext();
}
