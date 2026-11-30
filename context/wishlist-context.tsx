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

import { apiRequest, getAccessToken } from "@/lib/api";

const STORAGE_KEY = "safarnama-wishlist";

type WishlistContextValue = {
  slugs: string[];
  isSaved: (slug: string) => boolean;
  toggle: (slug: string, packageId?: string) => void;
  clear: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.every((value) => typeof value === "string")) {
          setSlugs(parsed);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const syncAccountWishlist = () => {
      if (!getAccessToken()) { setSlugs([]); return; }
      void apiRequest<any>("/account/wishlist").then((result) => {
        const rows = Array.isArray(result) ? result : result?.items ?? [];
        const accountSlugs = rows.map((row: any) => row.package?.slug).filter((value: unknown): value is string => typeof value === "string");
        setSlugs(accountSlugs);
      }).catch(() => undefined);
    };
    syncAccountWishlist();
    window.addEventListener("safarnama-auth-changed", syncAccountWishlist);
    return () => window.removeEventListener("safarnama-auth-changed", syncAccountWishlist);
  }, [ready]);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  }, [slugs, ready]);

  const toggle = useCallback((slug: string, packageId?: string) => {
    setSlugs((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
    if (getAccessToken() && packageId) {
      void (async () => {
        try {
          const current = await apiRequest<any>("/account/wishlist");
          const rows = Array.isArray(current) ? current : current?.items ?? [];
          const existing = rows.find((row: any) => row.package?.id === packageId || row.destination?.id === packageId || row.packageId === packageId);
          if (existing) await apiRequest(`/account/wishlist/${existing.id}`, { method: "DELETE" });
          else await apiRequest(`/account/wishlist/${packageId}`, { method: "POST" });
        } catch { /* keep the local guest wishlist; account sync errors surface on account page */ }
      })();
    }
  }, []);
  const clear = useCallback(() => setSlugs([]), []);
  const isSaved = useCallback((slug: string) => slugs.includes(slug), [slugs]);

  const value = useMemo(() => ({ slugs, isSaved, toggle, clear }), [slugs, isSaved, toggle, clear]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
