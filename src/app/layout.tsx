import Script from "next/script";
import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { SITE_URL } from "@/lib/compares";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: { google: "9tORGYiEX2iqEdbe1s6BacBEZU9-t-XEKmHAOZlHkc0" },
  title: "StackCost — Compare Recurring Bitcoin Costs in the US (2026 True-Cost Comparison)",
  description:
    "True all-in cost of recurring Bitcoin buys on Cash App, Strike, River, Robinhood, Swan, Kraken, Coinbase, PayPal and Fold. Fees, spreads and custody modeled for $100/week DCA — sources linked, estimates labeled.",
  openGraph: {
    title: "StackCost — The real all-in cost to DCA Bitcoin",
    description:
      "Fees + spreads + custody for recurring Bitcoin buys on 9 US platforms. Compare estimated fees.",
    type: "website",
    url: SITE_URL,
    siteName: "StackCost",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "StackCost — Cheapest way to DCA Bitcoin (US)",
    description: "True all-in cost of recurring Bitcoin buys across 9 US platforms.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "StackCost",
      url: SITE_URL,
      description: "Independent true-cost comparison of US Bitcoin DCA platforms.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "StackCost",
      url: SITE_URL,
      inLanguage: "en-US",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" >
      <body
        className="min-h-screen antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteNav />
        <main id="main"><details className="ny-check"><summary>Comparing from New York? <span>Check availability</span></summary><p>US comparisons show estimated costs. A low cost does not establish eligibility or guarantee a quote.</p><p><a href="https://support.kraken.com/articles/quick-start-for-clients-in-the-united-states">Kraken</a> excludes New York residents. Other providers marked “Check” have no confirmed status here.</p><p><b>Ask the provider</b> · Does the app support recurring purchases and my preferred withdrawal method in my state? What spread and transfer fees apply?</p><small>Eligibility notes reviewed December 18, 2026 · <a href="https://www.dfs.ny.gov/virtual_currency_businesses">NY DFS resources</a></small></details>{children}</main>
        <Footer />
        <Script src="/assets/brand/feedback-tab.js?v=3d5e919083ed" strategy="afterInteractive" />
      </body>
    </html>
  );
}
