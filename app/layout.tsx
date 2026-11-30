import type { Metadata } from "next";
import "./globals.css";
import { ScrollAnimations } from "@/components/shared/scroll-animations";
import { PageLoader } from "@/components/shared/page-loader";
import { LanguageProvider } from "@/context/language-context";
import { CurrencyProvider } from "@/context/currency-context";
import { WishlistProvider } from "@/context/wishlist-context";

export const metadata: Metadata = {
  title: {
    default: "Safarnama Tours | The Home of Hospitality",
    template: "%s | Safarnama Tours",
  },
  description:
    "Explore the world with the warmth of Pakistani hospitality. Discover international and domestic journeys with Safarnama Tours.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <LanguageProvider>
          <CurrencyProvider>
            <WishlistProvider>
              <ScrollAnimations />
              <PageLoader>{children}</PageLoader>
            </WishlistProvider>
          </CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
