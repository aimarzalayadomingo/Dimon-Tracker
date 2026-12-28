// El rang d'un jugador amb el color del seu tier.

import { formatTier, type Rank, type Tier } from "@/domain/rank.ts";

// Tailwind només genera les classes que troba escrites senceres al codi.
// Per això cada color va escrit complet ("text-emerald-400") i no muntat a trossos.
const TIER_TEXT: Record<Tier, string> = {
  IRON: "text-stone-400",
  BRONZE: "text-orange-400",
  SILVER: "text-slate-300",
  GOLD: "text-yellow-400",
  PLATINUM: "text-teal-300",
  EMERALD: "text-emerald-400",
  DIAMOND: "text-sky-400",
  MASTER: "text-fuchsia-400",
  GRANDMASTER: "text-red-400",
  CHALLENGER: "text-amber-300",
};

const TIER_BG: Record<Tier, string> = {
  IRON: "bg-stone-400",
  BRONZE: "bg-orange-400",
  SILVER: "bg-slate-300",
  GOLD: "bg-yellow-400",
  PLATINUM: "bg-teal-300",
  EMERALD: "bg-emerald-400",
  DIAMOND: "bg-sky-400",
  MASTER: "bg-fuchsia-400",
  GRANDMASTER: "bg-red-400",
  CHALLENGER: "bg-amber-300",
};

/** La franja de color que surt a l'esquerra de cada jugador. */
export function TierStripe({ rank }: { rank: Rank | null }) {
  return <span className={`block w-1 self-stretch ${rank ? TIER_BG[rank.tier] : "bg-zinc-700"}`} />;
}

/** "EMERALD II" a sobre i "37 LP" a sota. */
export function RankBadge({ rank }: { rank: Rank | null }) {
  if (rank === null) return <span className="font-display text-lg text-zinc-600 uppercase">Sin rango</span>;
  return (
    <span className="leading-tight">
      <span className={`block font-display text-xl font-bold tracking-wide uppercase ${TIER_TEXT[rank.tier]}`}>
        {formatTier(rank.tier)}
        {rank.division && ` ${rank.division}`}
      </span>
      <span className="text-xs text-zinc-500 tabular-nums">{rank.lp} LP</span>
    </span>
  );
}
