import Link from "next/link";
import type { Metadata } from "next";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { SITE_URL } from "@/lib/compares";
import { LAST_UPDATED, platforms } from "@/lib/platforms";
import { CalculatorClient } from "./CalculatorClient";

const title = "Bitcoin DCA Fee Calculator — Yearly All-In Cost by Platform";
const description = `Enter any weekly or monthly Bitcoin DCA amount and see the yearly all-in cost (buy fees + spread + first-buy fee + custody) on ${platforms.length} US platforms, ranked. Same formula as our methodology. Updated ${LAST_UPDATED}.`;

export const metadata: Metadata = {
  title: `${title} | StackCost`,
  description,
  alternates: { canonical: `${SITE_URL}/calculator` },
  openGraph: { title, description, url: `${SITE_URL}/calculator`, type: "website" },
};

export default function CalculatorPage() {
  return (
    <>
    <header className="vista calc-intro"><div className="inner">
      <p className="rubric">StackCost · Calculator</p>
      <h1>What do you pay <em>in bitcoin fees?</em></h1>
      <p className="deck">Choose an amount and how often you buy. Compare a year of fees, spreads and custody costs across platforms.</p>
    </div></header>
    <article className="inner calculator">
      <CalculatorClient />
      <details className="notes"><summary>Assumptions and disclosures · Reviewed {LAST_UPDATED} (ET)</summary>
        <p className="mt-4 text-base leading-relaxed text-zinc-300">
          Enter how much you buy and how often. We rank every platform by what a year of recurring buys costs you all-in:
          buy fees, spread, the standard fee on the first buy where it applies, and custody. Spreads marked
          &ldquo;estimate&rdquo; are our estimates from each platform&rsquo;s disclosures.
        </p>

      <div className="mt-6"><AffiliateDisclosure /></div>

      <p className="mt-3 text-xs text-zinc-500">
        Weekly = 52 buys; monthly = 12 buys. Same cost functions as every other page on StackCost (see{" "}
        <Link href="/methodology" className="text-amber-400 hover:underline">methodology</Link>). Withdrawal and miner fees are excluded; see{" "}
        <Link href="/costs/bitcoin-withdrawal-fees" className="text-amber-400 hover:underline">Bitcoin withdrawal fees</Link>. Buying once instead? See{" "}
        <Link href="/costs/buy" className="text-amber-400 hover:underline">one-time Bitcoin buy costs</Link>. Track changes on the{" "}
        <Link href="/fee-changes" className="text-amber-400 hover:underline">fee change log</Link>. Not financial advice.
      </p>
      </details>
    </article>
    </>
  );
}
