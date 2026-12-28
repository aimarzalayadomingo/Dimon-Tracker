// El podi dels tres primers del rànquing: cada jugador dret sobre el seu graó.
// Ordre visual: el 2n a l'esquerra, el 1r al mig (graó més alt) i el 3r a la dreta.

import { formatStatValue, type PlayerStats } from "@/domain/leaderboards.ts";
import { TierPill } from "./RankBadge.tsx";

// Cada graó: la seva alçada i el seu metall. Les classes van senceres perquè Tailwind les trobi.
const STEPS = [
  {
    place: 2,
    height: "h-24 sm:h-32",
    text: "text-silver",
    block: "border-silver from-silver/25",
    card: "border-silver/30",
  },
  {
    place: 1,
    height: "h-32 sm:h-44",
    text: "text-gold",
    block: "border-gold from-gold/30",
    card: "border-gold/50 shadow-[0_0_40px_-12px_var(--color-gold)]",
  },
  {
    place: 3,
    height: "h-16 sm:h-24",
    text: "text-bronze",
    block: "border-bronze from-bronze/25",
    card: "border-bronze/30",
  },
];

export function Podium({ top }: { top: PlayerStats[] }) {
  if (top.length < 3) return null;
  return (
    <div className="mb-12 grid grid-cols-3 items-end gap-2 sm:gap-4">
      {STEPS.map(({ place, height, text, block, card }) => {
        const s = top[place - 1];
        return (
          <div key={place} className="flex min-w-0 flex-col">
            {/* El jugador, a sobre del graó */}
            <div className={`mb-2 rounded-2xl border bg-panel px-2 py-4 text-center sm:px-4 ${card}`}>
              <p className="truncate text-base font-semibold sm:text-xl">{s.player.gameName}</p>
              <p className="truncate text-xs text-zinc-600">#{s.player.tagLine}</p>
              <div className="mt-3">
                <TierPill rank={s.rank} />
              </div>
              <p className="mt-2 font-stat text-2xl font-bold tabular-nums sm:text-3xl">
                {s.rank ? s.rank.lp : 0}
                <span className="ml-1 text-sm text-zinc-500">LP</span>
              </p>
              <p className="mt-1 hidden font-stat text-xs text-zinc-500 sm:block">
                {formatStatValue("winrate", s.winrate)} WR · {s.games} partidas
              </p>
            </div>

            {/* El graó: un bloc amb degradat del color del metall i el número a dins */}
            <div
              className={`flex items-start justify-center rounded-t-2xl border-t-4 bg-linear-to-b to-transparent pt-2 ${height} ${block}`}
            >
              <span className={`font-display text-5xl leading-none font-extrabold italic sm:text-7xl ${text}`}>
                {place}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
