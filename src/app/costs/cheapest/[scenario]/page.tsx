import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { NewsletterForm } from "@/components/NewsletterForm";
import { computeCost, formatPct, formatUsd } from "@/lib/calc";
import { SITE_URL } from "@/lib/compares";
import { costPages, HUB_SLUG } from "@/lib/costPages";
import { dcaSlug } from "@/lib/dcaAmounts";
import { BUY_HUB_PATH } from "@/lib/oneTimeBuys";
import { platforms } from "@/lib/platforms";
import {
  getScenario,
  HORIZON_WEEKLIES,
  HORIZON_YEARS,
  horizonCost,
  rankHorizon,
  rankSelfCustody,
  SCENARIO_HUB_PATH,
  SCENARIO_VERIFIED,
  scenarioPath,
  scenarios,
  zeroFeePlatforms,
} from "@/lib/scenarios";
import { WITHDRAWALS_SLUG } from "@/lib/withdrawals";

export const dynamicParams = false;

export function generateStaticParams() {
  return scenarios.map((s) => ({ scenario: s.slug }));
}

type Faq = { q: string; a: string };

const pageFor = (id: string) => costPages.find((c) => c.platformId === id);
const a = "text-amber-400 hover:underline";
const th = "px-4 py-3";
const td = "px-4 py-3";

function buildSelfCustody() {
  const rows = rankSelfCustody(100);
  const freeYes = rows.filter((r) => r.w?.freeOnchainPath === "yes");
  const best = freeYes[0];
  const faqs: Faq[] = [
    {
      q: "What is the cheapest way to DCA Bitcoin and move it to a hardware wallet?",
      a: `On our modeled $100/week paths, ${freeYes
        .slice(0, 3)
        .map((r) => `${r.p.name} (${formatUsd(r.c.allInCostUsd)}/yr to buy, ${r.w?.headline.toLowerCase()})`)
        .join("; ")} combine the lowest buy cost with a documented free on-chain withdrawal path. Verify current fees in-app before you buy or send.`,
    },
    {
      q: "Which platforms charge nothing to withdraw Bitcoin?",
      a: `Per each platform's own pages: ${freeYes.map((r) => `${r.p.name} (${r.w?.freePathDetail})`).join(" ")}`,
    },
    {
      q: "Why aren't network (miner) fees in the dollar totals?",
      a: "Bitcoin network fees change block to block and some platforms pass them through at send time, so we list each withdrawal policy as documented instead of inventing a dollar figure. Batching withdrawals (fewer, larger sends) is the simplest way to dilute any network fee.",
    },
  ];
  const body = (
    <>
      <section className="mt-10 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
              <th className={th}>#</th>
              <th className={th}>Platform</th>
              <th className={th}>$100/wk buy cost (1 yr)</th>
              <th className={th}>Free on-chain withdrawal?</th>
              <th className={th}>Withdrawal policy</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.p.id} className="border-b border-zinc-800/80 last:border-0 text-zinc-200">
                <td className={`${td} text-zinc-500`}>{i + 1}</td>
                <td className={`${td} font-medium`}>
                  {pageFor(r.p.id) ? <Link href={`/costs/${pageFor(r.p.id)!.slug}`} className="hover:text-amber-400">{r.p.name}</Link> : r.p.name}
                </td>
                <td className={`${td} tabular-nums`}>
                  {formatUsd(r.c.allInCostUsd)}
                  <div className="text-xs text-zinc-500">{formatPct(r.c.allInPct)}{r.p.spreadConfidence === "estimate" ? " · spread est." : ""}</div>
                </td>
                <td className={td}>
                  {r.w?.freeOnchainPath === "yes" ? <span className="text-emerald-400">Yes</span> : r.w?.freeOnchainPath === "limited" ? <span className="text-amber-300">Limited</span> : <span className="text-zinc-400">No</span>}
                </td>
                <td className={`${td} text-xs text-zinc-400`}>
                  {r.w ? (
                    <>
                      {r.w.headline}. <Link href={`/costs/${r.w.slug}`} className={a}>Details →</Link>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="mt-3 text-xs text-zinc-500">
        Buy cost = 52 weekly $100 recurring buys on each platform&apos;s modeled path (fees + documented or estimated spread + custody). Withdrawal network fees excluded because they vary.
        Full withdrawal table: <Link href={`/costs/${WITHDRAWALS_SLUG}`} className={a}>Bitcoin withdrawal fees</Link>.
      </p>
      <section className="mt-10 max-w-3xl space-y-4 text-sm leading-relaxed text-zinc-300">
        <h2 className="text-xl font-semibold text-zinc-50">How to read this</h2>
        {best ? (
          <p>
            <strong className="text-amber-400">{best.p.name}</strong> is the lowest-cost platform here that also documents a free on-chain withdrawal path: {best.w?.answer}
          </p>
        ) : null}
        <p>
          <strong className="text-zinc-100">Watch the minimums and speeds.</strong> &quot;Free&quot; usually means a specific speed or setting: Strike&apos;s Flexible (~24h) tier, Cash App&apos;s standard speed with a 100,000-sat minimum, River&apos;s one free standard send per month, Swan&apos;s auto-withdrawal. Faster sends can cost extra.
        </p>
        <p>
          <strong className="text-zinc-100">Withdrawing can save you money elsewhere.</strong> Swan waives its 0.03%/month Swan Safe custody fee when auto-withdrawal is enabled, which is the path we model.
        </p>
        <p>
          <strong className="text-zinc-100">Paid-withdrawal platforms:</strong> if you DCA on a platform that charges a network fee per send, batch your sends (for example monthly or quarterly) so one fee covers many buys.
        </p>
      </section>
    </>
  );
  const itemList = rows.map((r) => ({ name: r.p.name, url: r.w ? `${SITE_URL}/costs/${r.w.slug}` : r.p.website }));
  const lead = best
    ? `At $100/week, ${best.p.name} is the cheapest path that pairs a low buy cost (${formatUsd(best.c.allInCostUsd)}/yr) with a documented free on-chain withdrawal.`
    : "";
  return { faqs, body, itemList, lead };
}

function buildNoFees() {
  const rows = zeroFeePlatforms(100);
  const fold = platforms.find((p) => p.id === "fold");
  const cheapestPaid = platforms
    .filter((p) => !rows.some((r) => r.p.id === p.id))
    .map((p) => ({ p, c: computeCost(p, 100) }))
    .sort((x, y) => x.c.allInCostUsd - y.c.allInCostUsd)[0];
  const faqs: Faq[] = [
    {
      q: "Can you buy Bitcoin with no fees in the US?",
      a: `Only on specific paths. ${rows
        .map((r) => `${r.p.name}: ${r.c.spreadPaid === 0 ? "no fee and no spread on its documented path" : `no recurring fee but a ${formatPct(r.p.spreadEstimatePct)} ${r.p.spreadConfidence === "estimate" ? "estimated " : ""}spread`} (${formatUsd(r.c.allInCostUsd)}/yr at $100/week)`)
        .join("; ")}. Verify in-app before you buy.`,
    },
    {
      q: "What is the spread and why does it matter?",
      a: "The spread is the gap between the market mid-price and the price you actually pay. A platform can advertise a $0 fee and still be paid through the spread, so we count it in every all-in total.",
    },
    {
      q: "Is Fold free to buy Bitcoin?",
      a: "Fold charges 0% and adds no spread of its own only when you keep a Reserve balance of $5,000 or more; BitGo's market spread is still in the price. Without Reserve, Fold charges a 1% transaction fee on buys, including Auto-Stack, which is the path we rank.",
    },
  ];
  const body = (
    <>
      <section className="mt-10 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
              <th className={th}>#</th>
              <th className={th}>Platform</th>
              <th className={th}>Recurring fee</th>
              <th className={th}>Spread</th>
              <th className={th}>True cost, $100/wk (1 yr)</th>
              <th className={th}>Modeled path</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.p.id} className="border-b border-zinc-800/80 last:border-0 text-zinc-200">
                <td className={`${td} text-zinc-500`}>{i + 1}</td>
                <td className={`${td} font-medium`}>
                  {pageFor(r.p.id) ? <Link href={`/costs/${pageFor(r.p.id)!.slug}`} className="hover:text-amber-400">{r.p.name}</Link> : r.p.name}
                </td>
                <td className={`${td} tabular-nums`}>
                  0%
                  {r.p.firstBuyPaysStandardFee ? <div className="text-xs text-zinc-500">after a {formatPct(r.p.standardBuyFeePct)} first buy</div> : null}
                </td>
                <td className={`${td} tabular-nums`}>
                  {formatPct(r.p.spreadEstimatePct)}
                  <div className="text-xs text-zinc-500">{r.p.spreadConfidence === "estimate" ? "estimate" : "documented"}</div>
                </td>
                <td className={`${td} tabular-nums`}>
                  {formatUsd(r.c.allInCostUsd)}
                  <div className="text-xs text-zinc-500">{formatPct(r.c.allInPct)}</div>
                </td>
                <td className={`${td} text-xs text-zinc-400`}>{r.p.pathModeled}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="mt-3 text-xs text-zinc-500">
        52 weekly $100 recurring buys. &quot;Recurring fee&quot; is the modeled fee after any DCA waiver. Spread estimates come from each platform&apos;s own disclosure; see <Link href="/methodology" className={a}>methodology</Link>.
      </p>
      <section className="mt-10 max-w-3xl space-y-4 text-sm leading-relaxed text-zinc-300">
        <h2 className="text-xl font-semibold text-zinc-50">What &quot;no fees&quot; really means</h2>
        <p>
          A 0% fee is not the same as a 0% cost. Of the {rows.length} platforms with a 0% modeled recurring-buy fee, the cost ranges from {formatUsd(rows[0].c.allInCostUsd)} to {formatUsd(rows[rows.length - 1].c.allInCostUsd)} a year at $100/week once spread is counted.
        </p>
        <p>
          <strong className="text-zinc-100">Cash App Auto Invest</strong> is the one path whose official fee page states both zero fees and zero spread (Auto Invest, Paid in Bitcoin, Round Ups). Cash App&apos;s Market Buy is different: 2.0% on $1–$499 buys. Don&apos;t mix them up.
        </p>
        <p>
          <strong className="text-zinc-100">Robinhood</strong> charges no commission on default routing, but discloses that it receives $0.95 per $100 from its market maker, paid inside the spread, so the true cost is at least about 0.95%.
        </p>
        {fold ? (
          <p>
            <strong className="text-zinc-100">Fold</strong> is 0% only with a $5,000+ Reserve balance (BitGo&apos;s market spread remains). On the free plan without Reserve, which is what we rank, it costs {formatUsd(computeCost(fold, 100).allInCostUsd)} a year at $100/week. See <Link href="/costs/fold-bitcoin-fees" className={a}>Fold Bitcoin fees</Link>.
          </p>
        ) : null}
        {cheapestPaid ? (
          <p>
            For comparison, the cheapest platform that does charge a recurring fee is {cheapestPaid.p.name} at {formatUsd(cheapestPaid.c.allInCostUsd)} a year on the same schedule.
          </p>
        ) : null}
      </section>
    </>
  );
  const itemList = rows.map((r) => ({ name: r.p.name, url: pageFor(r.p.id) ? `${SITE_URL}/costs/${pageFor(r.p.id)!.slug}` : r.p.website }));
  const lead = `${rows.length} US platforms charge a 0% recurring-buy fee on their modeled paths; once spread is counted, $100/week costs ${formatUsd(rows[0].c.allInCostUsd)} to ${formatUsd(rows[rows.length - 1].c.allInCostUsd)} a year.`;
  return { faqs, body, itemList, lead };
}

function buildLongTerm() {
  const ranked = rankHorizon(100, 10);
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const tenYearByWeekly = platforms
    .map((p) => ({ p, costs: HORIZON_WEEKLIES.map((w) => horizonCost(p, w, 10)) }))
    .sort((x, y) => x.costs[1].allInCostUsd - y.costs[1].allInCostUsd);
  const faqs: Faq[] = [
    {
      q: "How much do fees cost if I DCA $100 a week into Bitcoin for 10 years?",
      a: `At today's modeled fees, $52,000 invested over 10 years costs ${formatUsd(best.long.allInCostUsd)} on ${best.p.name} versus ${formatUsd(worst.long.allInCostUsd)} on ${worst.p.name}, a gap of ${formatUsd(worst.long.allInCostUsd - best.long.allInCostUsd)}. This is a projection, not a quote: fees change.`,
    },
    {
      q: "Does the cost percentage go down over time?",
      a: "Mostly no. Percentage fees and spreads apply to every buy, so the dollar cost grows in line with what you invest. The exception is a one-off first-buy fee (Strike, River), which gets diluted over more buys.",
    },
    {
      q: "Does this include Bitcoin price changes?",
      a: "No. These are the dollars lost to fees and spread at the moment of each buy. What that Bitcoin is worth later depends on price, which we don't forecast.",
    },
  ];
  const body = (
    <>
      <section className="mt-10 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
              <th className={th}>#</th>
              <th className={th}>Platform</th>
              {HORIZON_YEARS.map((y) => (
                <th key={y} className={th}>$100/wk, {y} yr{y > 1 ? "s" : ""}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranked.map((r, i) => (
              <tr key={r.p.id} className="border-b border-zinc-800/80 last:border-0 text-zinc-200">
                <td className={`${td} text-zinc-500`}>{i + 1}</td>
                <td className={`${td} font-medium`}>
                  {pageFor(r.p.id) ? <Link href={`/costs/${pageFor(r.p.id)!.slug}`} className="hover:text-amber-400">{r.p.name}</Link> : r.p.name}
                  {r.p.spreadConfidence === "estimate" ? <div className="text-xs font-normal text-zinc-500">spread estimate</div> : null}
                </td>
                {r.costs.map((c, j) => (
                  <td key={j} className={`${td} tabular-nums`}>
                    {formatUsd(c.allInCostUsd)}
                    <div className="text-xs text-zinc-500">of {formatUsd(c.totalInvested)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="mt-3 text-xs text-zinc-500">
        Projection (estimate): 52 buys a year at each platform&apos;s current modeled fees and spread, unchanged for the whole period. No custody fee applies on any modeled path. Network withdrawal fees excluded.
      </p>
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-zinc-50">10-year fee drag by weekly amount</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
                <th className={th}>Platform</th>
                {HORIZON_WEEKLIES.map((w) => (
                  <th key={w} className={th}>
                    <Link href={`/costs/dca/${dcaSlug(w)}`} className="hover:text-amber-400">${w}/wk</Link> × 10 yrs
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tenYearByWeekly.map((r) => (
                <tr key={r.p.id} className="border-b border-zinc-800/80 last:border-0 text-zinc-200">
                  <td className={`${td} font-medium`}>{r.p.name}</td>
                  {r.costs.map((c, j) => (
                    <td key={j} className={`${td} tabular-nums`}>
                      {formatUsd(c.allInCostUsd)}
                      <div className="text-xs text-zinc-500">{formatPct(c.allInPct)}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-10 max-w-3xl space-y-4 text-sm leading-relaxed text-zinc-300">
        <h2 className="text-xl font-semibold text-zinc-50">Why a 1% difference matters over a decade</h2>
        <p>
          Fees look small on a single $100 buy. Over 520 weekly buys the gap between the cheapest and most expensive modeled path at $100/week is {formatUsd(worst.long.allInCostUsd - best.long.allInCostUsd)}: money that never turned into Bitcoin.
        </p>
        <p>
          Fees do change. In 2026 alone Strike moved its target spread, Swan&apos;s 0.50% promo ended and Fold dropped its paid membership; we log every change we verify on the <Link href="/fee-changes" className={a}>fee change log</Link>. Treat these figures as a guide to relative cost, not a guarantee.
        </p>
      </section>
    </>
  );
  const itemList = ranked.map((r) => ({ name: r.p.name, url: pageFor(r.p.id) ? `${SITE_URL}/costs/${pageFor(r.p.id)!.slug}` : r.p.website }));
  const lead = `$100/week for 10 years ($52,000 invested): ${best.p.name} costs ${formatUsd(best.long.allInCostUsd)} in fees and spread versus ${formatUsd(worst.long.allInCostUsd)} on ${worst.p.name}, at today's modeled fees (estimate).`;
  return { faqs, body, itemList, lead };
}

function build(slug: string) {
  if (slug === "self-custody") return buildSelfCustody();
  if (slug === "no-fees") return buildNoFees();
  if (slug === "long-term") return buildLongTerm();
  return undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ scenario: string }> }): Promise<Metadata> {
  const { scenario } = await params;
  const s = getScenario(scenario);
  const b = build(scenario);
  if (!s || !b) return { title: "StackCost" };
  const url = `${SITE_URL}${scenarioPath(s.slug)}`;
  const description = `${b.lead} ${platforms.length} US platforms, sources linked. Checked ${SCENARIO_VERIFIED}.`.slice(0, 300);
  return {
    title: `${s.title} | StackCost`,
    description,
    alternates: { canonical: url },
    openGraph: { title: s.title, description, url, type: "article" },
  };
}

export default async function ScenarioPage({ params }: { params: Promise<{ scenario: string }> }) {
  const { scenario } = await params;
  const s = getScenario(scenario);
  const b = build(scenario);
  if (!s || !b) notFound();
  const url = `${SITE_URL}${scenarioPath(s.slug)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: s.title,
      description: s.description,
      dateModified: SCENARIO_VERIFIED,
      mainEntityOfPage: url,
      publisher: { "@type": "Organization", name: "StackCost", url: SITE_URL },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: b.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: s.title, itemListElement: b.itemList.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.url })) },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "StackCost", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Cheapest way to buy Bitcoin", item: `${SITE_URL}${SCENARIO_HUB_PATH}` },
        { "@type": "ListItem", position: 3, name: s.label, item: url },
      ],
    },
  ];
  const others = scenarios.filter((x) => x.slug !== s.slug);
  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-zinc-500">
        <Link href="/" className={a}>StackCost</Link>
        <span className="mx-2">/</span>
        <Link href={SCENARIO_HUB_PATH} className={a}>Cheapest way to buy Bitcoin</Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-400">{s.label}</span>
      </nav>
      <header className="mt-6 max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-widest text-amber-500/90">Scenario · Checked {SCENARIO_VERIFIED}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">{s.h1}</h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300">{s.description}</p>
        <p className="mt-3 text-base leading-relaxed text-zinc-300">{b.lead}</p>
      </header>
      <div className="mt-6"><AffiliateDisclosure /></div>
      {b.body}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-zinc-50">FAQ</h2>
        <dl className="mt-4 space-y-5">
          {b.faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-medium text-zinc-100">{f.q}</dt>
              <dd className="mt-1 text-sm text-zinc-400">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-zinc-50">More ways to compare</h2>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {others.map((o) => (
            <Link key={o.slug} href={scenarioPath(o.slug)} className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-amber-500/50 hover:text-amber-400">{o.label}</Link>
          ))}
          <Link href={`/costs/${HUB_SLUG}`} className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-amber-500/50 hover:text-amber-400">Cheapest DCA ranking</Link>
          <Link href={BUY_HUB_PATH} className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-amber-500/50 hover:text-amber-400">One-time buy costs</Link>
          <Link href={`/costs/${WITHDRAWALS_SLUG}`} className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-amber-500/50 hover:text-amber-400">Withdrawal fees</Link>
          <Link href="/calculator" className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:border-amber-500/50 hover:text-amber-400">DCA calculator</Link>
        </div>
      </section>
      <section id="alerts" className="mt-12 rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-zinc-50">Get alerted when fees change.</h2>
        <p className="mt-2 max-w-xl text-sm text-zinc-400">We re-check these platforms and email when the ranking moves. Unsubscribe anytime.</p>
        <div className="relative mt-5 max-w-lg"><NewsletterForm /></div>
      </section>
      <div className="mt-10"><AffiliateDisclosure compact /></div>
    </article>
  );
}
