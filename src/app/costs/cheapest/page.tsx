import Link from "next/link";
import type { Metadata } from "next";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { computeCost, formatUsd } from "@/lib/calc";
import { SITE_URL } from "@/lib/compares";
import { HUB_SLUG } from "@/lib/costPages";
import { BUY_HUB_PATH } from "@/lib/oneTimeBuys";
import { platforms } from "@/lib/platforms";
import { SCENARIO_HUB_PATH, SCENARIO_VERIFIED, scenarioPath, scenarios } from "@/lib/scenarios";
import { WITHDRAWALS_SLUG } from "@/lib/withdrawals";

const TITLE = "Cheapest Way to Buy Bitcoin (2026): By Scenario";
const DESC = `The cheapest way to buy Bitcoin depends on what you're doing: stacking into self-custody, chasing zero fees, or DCA'ing for a decade. ${platforms.length} US platforms compared on true all-in cost. Checked ${SCENARIO_VERIFIED}.`;

export const metadata: Metadata = {
  title: `${TITLE} | StackCost`,
  description: DESC,
  alternates: { canonical: `${SITE_URL}${SCENARIO_HUB_PATH}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE_URL}${SCENARIO_HUB_PATH}`, type: "article" },
};

export default function ScenarioHub() {
  const cheapest = platforms.map((p) => ({ p, c: computeCost(p, 100) })).sort((x, y) => x.c.allInCostUsd - y.c.allInCostUsd)[0];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: TITLE,
      itemListElement: scenarios.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.title, url: `${SITE_URL}${scenarioPath(s.slug)}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "StackCost", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Cheapest way to buy Bitcoin", item: `${SITE_URL}${SCENARIO_HUB_PATH}` },
      ],
    },
  ];
  const card = "block rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 hover:border-amber-500/50";
  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-zinc-500">
        <Link href="/" className="text-amber-400 hover:underline">StackCost</Link>
        <span className="mx-2">/</span><span className="text-zinc-400">Cheapest way to buy Bitcoin</span>
      </nav>
      <header className="mt-6 max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-widest text-amber-500/90">Scenarios · Checked {SCENARIO_VERIFIED}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">The cheapest way to buy Bitcoin, by scenario</h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300">
          &quot;Cheapest&quot; depends on what you&apos;re trying to do. On a plain $100/week recurring buy, {cheapest.p.name} is cheapest at {formatUsd(cheapest.c.allInCostUsd)} a year on its modeled path, but the answer can change once you add withdrawals, a long horizon, or a one-time purchase.
        </p>
      </header>
      <div className="mt-6"><AffiliateDisclosure /></div>
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {scenarios.map((s) => (
          <Link key={s.slug} href={scenarioPath(s.slug)} className={card}>
            <h2 className="font-semibold text-zinc-50">{s.h1}</h2>
            <p className="mt-2 text-sm text-zinc-400">{s.description}</p>
            <span className="mt-3 inline-block text-sm text-amber-400">See the ranking →</span>
          </Link>
        ))}
        <Link href={`/costs/${HUB_SLUG}`} className={card}>
          <h2 className="font-semibold text-zinc-50">Cheapest recurring (DCA) buy</h2>
          <p className="mt-2 text-sm text-zinc-400">All {platforms.length} platforms ranked at $25, $100 and $500 a week, plus weekly and monthly amount pages.</p>
          <span className="mt-3 inline-block text-sm text-amber-400">See the ranking →</span>
        </Link>
        <Link href={BUY_HUB_PATH} className={card}>
          <h2 className="font-semibold text-zinc-50">Cheapest one-time buy</h2>
          <p className="mt-2 text-sm text-zinc-400">Buying $100 to $10,000 once? DCA waivers don&apos;t apply. Fee + spread by amount.</p>
          <span className="mt-3 inline-block text-sm text-amber-400">See the ranking →</span>
        </Link>
        <Link href={`/costs/${WITHDRAWALS_SLUG}`} className={card}>
          <h2 className="font-semibold text-zinc-50">Cheapest Bitcoin withdrawals</h2>
          <p className="mt-2 text-sm text-zinc-400">What each platform charges to send Bitcoin to your own wallet, cheapest first.</p>
          <span className="mt-3 inline-block text-sm text-amber-400">See the ranking →</span>
        </Link>
      </section>
      <p className="mt-6 text-xs text-zinc-500">
        Every figure is computed from the same fee data as the rest of StackCost; estimates are labeled. <Link href="/methodology" className="text-amber-400 hover:underline">Methodology</Link> · <Link href="/fee-changes" className="text-amber-400 hover:underline">Fee change log</Link>
      </p>
      <div className="mt-10"><AffiliateDisclosure compact /></div>
    </article>
  );
}
