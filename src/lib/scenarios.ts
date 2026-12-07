/**
 * "Cheapest way to buy Bitcoin when…" scenario longtails: /costs/cheapest/{slug}.
 * No new fee figures live here — every number is computed from platforms.ts (buy fee + spread + custody)
 * and withdrawals.ts (withdrawal policy). Spot-checked against official fee pages 2026-12-07 (ET):
 * Strike (0.21% target spread), River (~0.25% buy spread), Swan (1%, free withdrawals), Cash App (Auto Buy 0%/0% spread),
 * Robinhood (0.95% market-maker payment), Fold (Reserve $5,000+). No changes found.
 */
import { computeCost, type CostBreakdown } from "./calc";
import { platforms, type Platform } from "./platforms";
import { getWithdrawalByPlatform, type WithdrawalPolicy } from "./withdrawals";

export const SCENARIO_HUB_PATH = "/costs/cheapest";
export const SCENARIO_VERIFIED = "2026-12-07";
export const HORIZON_YEARS = [1, 5, 10] as const;
export const HORIZON_WEEKLIES = [25, 100, 500] as const;

export interface Scenario {
  slug: string;
  /** Short label for links and breadcrumbs. */
  label: string;
  title: string;
  h1: string;
  description: string;
}

export const scenarios: Scenario[] = [
  {
    slug: "self-custody",
    label: "DCA into self-custody",
    title: "Cheapest Way to DCA Bitcoin Into Self-Custody (2026): Buy + Withdrawal Cost",
    h1: "The cheapest way to DCA Bitcoin into your own wallet",
    description:
      "Buying cheaply is half the job. We combine each platform's all-in recurring-buy cost with its documented withdrawal policy to find the cheapest path from paycheck to cold storage.",
  },
  {
    slug: "no-fees",
    label: "Bitcoin with no fees",
    title: "Can You Buy Bitcoin With No Fees? Zero-Fee DCA Platforms Ranked (2026)",
    h1: "Can you really buy Bitcoin with no fees?",
    description:
      "Several US apps advertise $0 or 0% fees on recurring Bitcoin buys. We check what each one still costs once spread is counted, using the platforms' own disclosures.",
  },
  {
    slug: "long-term",
    label: "5- and 10-year DCA cost",
    title: "True Cost to DCA Bitcoin for 5 or 10 Years (2026): Fees Over Time",
    h1: "What DCA'ing Bitcoin for 5 or 10 years really costs in fees",
    description:
      "Small percentage differences add up. We project the all-in fee and spread drag of a weekly Bitcoin DCA over 1, 5 and 10 years on each US platform, assuming today's fees stay the same.",
  },
];

export function scenarioPath(slug: string) {
  return `${SCENARIO_HUB_PATH}/${slug}`;
}
export function getScenario(slug: string) {
  return scenarios.find((s) => s.slug === slug);
}

export interface SelfCustodyRow {
  p: Platform;
  c: CostBreakdown;
  w: WithdrawalPolicy | undefined;
}

/** Ranked by all-in buy cost; free on-chain withdrawal path ("yes" > "limited" > "no") breaks ties. */
export function rankSelfCustody(weeklyUsd = 100): SelfCustodyRow[] {
  const order = { yes: 0, limited: 1, no: 2 } as const;
  return platforms
    .map((p) => ({ p, c: computeCost(p, weeklyUsd), w: getWithdrawalByPlatform(p.id) }))
    .sort((a, b) => a.c.allInCostUsd - b.c.allInCostUsd || order[a.w?.freeOnchainPath ?? "no"] - order[b.w?.freeOnchainPath ?? "no"]);
}

/** Platforms whose modeled recurring-buy fee (after any DCA waiver) is 0%. */
export function zeroFeePlatforms(weeklyUsd = 100) {
  return platforms
    .filter((p) => p.buyFeePct === 0 && !p.buyFeeTiers)
    .map((p) => ({ p, c: computeCost(p, weeklyUsd) }))
    .sort((a, b) => a.c.allInCostUsd - b.c.allInCostUsd);
}

/** Multi-year projection: same weekly buy for N years at today's modeled fees. */
export function horizonCost(p: Platform, weeklyUsd: number, years: number) {
  return computeCost(p, weeklyUsd, 52 * years);
}

export function rankHorizon(weeklyUsd = 100, years = 10) {
  return platforms
    .map((p) => ({ p, costs: HORIZON_YEARS.map((y) => horizonCost(p, weeklyUsd, y)), long: horizonCost(p, weeklyUsd, years) }))
    .sort((a, b) => a.long.allInCostUsd - b.long.allInCostUsd);
}
