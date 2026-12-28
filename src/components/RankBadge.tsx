// El rang d'un jugador: una píndola del color del seu tier i els LP al costat.

import { formatTier, type Rank, type Tier } from "@/domain/rank.ts";

// Tailwind només genera les classes que troba escrites senceres al codi.
// Per això cada color va escrit complet ("text-emerald-300") i no muntat a trossos.
const TIER_PILL: Record<Tier, string> = {
  IRON: "bg-stone-400/10 text-stone-300 ring-stone-400/30",
  BRONZE: "bg-orange-400/10 text-orange-300 ring-orange-400/30",
  SILVER: "bg-slate-300/10 text-slate-200 ring-slate-300/30",
  GOLD: "bg-yellow-400/10 text-yellow-300 ring-yellow-400/30",
  PLATINUM: "bg-teal-300/10 text-teal-200 ring-teal-300/30",
  EMERALD: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30",
  DIAMOND: "bg-sky-400/10 text-sky-300 ring-sky-400/30",
  MASTER: "bg-fuchsia-400/10 text-fuchsia-300 ring-fuchsia-400/30",
  GRANDMASTER: "bg-red-400/10 text-red-300 ring-red-400/30",
  CHALLENGER: "bg-amber-300/10 text-amber-200 ring-amber-300/30",
};

export function TierPill({ rank }: { rank: Rank | null }) {
  if (rank === null) {
    return (
      <span className="inline-block rounded-full px-3 py-0.5 font-stat text-sm font-semibold text-zinc-500 uppercase ring-1 ring-line">
        Sin rango
      </span>
    );
  }
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 font-stat text-sm font-bold tracking-wider whitespace-nowrap uppercase ring-1 ${TIER_PILL[rank.tier]}`}
    >
      {formatTier(rank.tier)}
      {rank.division && ` ${rank.division}`}
    </span>
  );
}

/** La píndola del tier i, al costat, els LP. */
export function RankBadge({ rank }: { rank: Rank | null }) {
  return (
    <span className="flex items-center gap-2">
      <TierPill rank={rank} />
      {rank && <span className="font-stat text-sm font-semibold text-zinc-300 tabular-nums">
          {rank.lp} <span className="text-zinc-500">LP</span>
        </span>}
    </span>
  );
}
