import { computeCost, formatUsd } from "@/lib/calc";
import type { Metadata } from "next";
import Link from "next/link";
import { ComparisonTable } from "@/components/ComparisonTable";
import { NewsletterForm } from "@/components/NewsletterForm";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { getAllComparePairs } from "@/lib/compares";
import { LAST_UPDATED, SCENARIO, platforms } from "@/lib/platforms";
import { costPages, HUB_SLUG } from "@/lib/costPages";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const hubs = [
  {
    href: `/costs/${HUB_SLUG}`,
    title: "Cheapest Bitcoin DCA in the US",
    body: "Ranked all-in cost for recurring buys — the short answer.",
  },
  {
    href: "/costs/bitcoin-withdrawal-fees",
    title: "Bitcoin withdrawal fees",
    body: "Which apps let you move BTC to your own wallet for free.",
  },
  {
    href: "/calculator",
    title: "DCA fee calculator",
    body: "Any weekly or monthly amount — ranked yearly all-in cost.",
  },
  {
    href: "/compare",
    title: "Head-to-head comparisons",
    body: "Platform vs platform at $25, $100 and $500 per week.",
  },
  {
    href: "/fee-changes",
    title: "Fee change log",
    body: "Every promo, tier and fee change we track, dated.",
  },
  {
    href: "/methodology",
    title: "Methodology",
    body: "The exact formula, assumptions and sources behind every number.",
  },
];

export default function HomePage() {
  const totals = platforms.map(p=>computeCost(p).allInCostUsd);
  const samplePairs = getAllComparePairs().slice(0, 6);

  return (
    <>
      <section className="vista">
        <div className="inner">
          <p className="rubric">U.S. platform comparison</p>
          <h1>Buying bitcoin <em>on a schedule.</em></h1>
          <p className="deck">See how fees and the price difference called a spread affect what you pay across U.S. platforms.</p>
          <div className="actions">
            <Link href="/calculator">Calculate my fees <span aria-hidden="true">→</span></Link>
            <a href="#compare">Compare platforms</a>
          </div>
          <p className="review">Fees reviewed {LAST_UPDATED} (ET) · Educational estimates</p>
        </div>
      </section>
      <section className="example">
        <div className="inner">
          <div><p className="rubric">Example</p><h2>$100 a week for one year</h2><p>Compare the estimated fees, spread and custody costs on $5,200 in recurring purchases.</p></div>
          <dl>
            <div><dt>Lowest cost</dt><dd>{formatUsd(Math.min(...totals))}</dd></div>
            <div><dt>Highest cost</dt><dd>{formatUsd(Math.max(...totals))}</dd></div>
            <div><dt>Difference</dt><dd>{formatUsd(Math.max(...totals) - Math.min(...totals))}</dd></div>
          </dl>
        </div>
      </section>
      <div className="inner notes">
        <details><summary>How this example works and what to check</summary>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-500">
            Fee pages advertise buy %, but spreads, first-purchase charges, custody, and
            withdrawal friction decide what you actually keep. We model{" "}
            <span className="text-zinc-300">{SCENARIO.label}</span> with a transparent
            formula — estimates labeled, sources linked.
          </p>
          <div className="mt-4"><AffiliateDisclosure /></div>
        </details>
      </div>

      <section id="compare" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-50">Platform comparison</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Scenario: {SCENARIO.label} (${SCENARIO.weeklyUsd * SCENARIO.weeks} invested).
              Expand a row for sources and breakdown.
            </p>
          </div>
          <Link href="/methodology" className="text-sm text-amber-400 hover:underline">
            Full methodology →
          </Link>
        </div>
        <ComparisonTable />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="mb-6 text-2xl">Explore StackCost</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hubs.map((h) => (
            <li key={h.href}>
              <Link
                href={h.href}
                className="block h-full rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 transition hover:border-amber-500/40"
              >
                <span className="font-medium text-zinc-100">{h.title} →</span>
                <span className="mt-1 block text-sm text-zinc-500">{h.body}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-zinc-500">
          True-cost guides:{" "}
          {costPages.map((c, i) => {
            const name = platforms.find((p) => p.id === c.platformId)?.name ?? c.slug;
            return (
              <span key={c.slug}>
                {i > 0 && " · "}
                <Link href={`/costs/${c.slug}`} className="text-amber-400 hover:underline">
                  {name} fees
                </Link>
              </span>
            );
          })}
        </p>
      </section>

      <section className="border-y border-zinc-800 bg-zinc-900/20">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-zinc-50">Head-to-head</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {getAllComparePairs().length} pair pages with $25 / $100 / $500 weekly all-in for 1 year.
              </p>
            </div>
            <Link href="/compare" className="text-sm text-amber-400 hover:underline">
              All comparisons →
            </Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {samplePairs.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/compare/${p.slug}`}
                  className="block rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-sm text-zinc-200 transition hover:border-amber-500/40 hover:text-amber-400"
                >
                  {p.a.name} vs {p.b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="alerts"
        className="border-b border-zinc-800 bg-zinc-900/30"
      >
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold text-zinc-50">Get fee-change alerts</h2>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Platforms quietly change tiers and promos. Join the list for occasional updates
            when US DCA costs move — no spam, unsubscribe anytime.
          </p>
          <div className="relative mt-6 max-w-lg">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
