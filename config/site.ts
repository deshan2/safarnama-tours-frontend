export const siteConfig = {
  name: "Safarnama Tours",
  description: "Discover beyond with unforgettable travel experiences.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  defaultLocale: "en",
  supportedLocales: ["en", "ur", "ar"] as const,
  defaultCurrency: "PKR",
  supportedCurrencies: ["PKR", "USD", "AED", "EUR"] as const,
};