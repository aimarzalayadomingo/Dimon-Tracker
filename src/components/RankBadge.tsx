// El rang d'un jugador amb el color del seu tier: "Emerald II · 37 LP".

import { formatTier, type Rank, type Tier } from "@/domain/rank.ts";

// Tailwind només genera les classes que troba escrites senceres al codi.
// Per això cada color va escrit complet ("text-emerald-400") i no muntat a trossos.
const TIER_COLORS: Record<Tier, string> = {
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

export function RankBadge({ rank, size = "md" }: { rank: Rank | null; size?: "md" | "lg" }) {
  const textSize = size === "lg" ? "text-2xl" : "text-sm";
  if (rank === null) return <span className={`${textSize} text-zinc-500`}>Sin rango</span>;

  return (
    <span className={`${textSize} whitespace-nowrap`}>
      <span className={`font-bold ${TIER_COLORS[rank.tier]}`}>
        {formatTier(rank.tier)}
        {rank.division && ` ${rank.division}`}
      </span>
      <span className="text-zinc-400"> · {rank.lp} LP</span>
    </span>
  );
}
