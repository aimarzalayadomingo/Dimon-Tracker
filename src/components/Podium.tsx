// El podi dels tres primers del rànquing: el 2n a l'esquerra, el 1r al mig (més alt) i el 3r a la dreta.

import { formatStatValue, type PlayerStats } from "@/domain/leaderboards.ts";
import { Position } from "./Position.tsx";
import { TierPill } from "./RankBadge.tsx";

// Ordre visual i alçada de cada graó. Les classes van senceres perquè Tailwind les trobi.
const STEPS = [
  { place: 2, height: "sm:pt-10", glow: "" },
  { place: 1, height: "sm:pt-0", glow: "ring-1 ring-volt/40 bg-volt/[0.04]" },
  { place: 3, height: "sm:pt-16", glow: "" },
];

export function Podium({ top }: { top: PlayerStats[] }) {
  if (top.length < 3) return null;
  return (
    <div className="mb-10 grid gap-3 sm:grid-cols-3 sm:items-end">
      {STEPS.map(({ place, height, glow }) => {
        const s = top[place - 1];
        return (
          <div key={place} className={height}>
            <div className={`rounded-2xl border border-line bg-panel p-5 text-center ${glow}`}>
              <Position value={place} />
              <p className="mt-3 truncate text-xl font-semibold">{s.player.gameName}</p>
              <p className="text-xs text-zinc-600">#{s.player.tagLine}</p>
              <div className="mt-3">
                <TierPill rank={s.rank} />
              </div>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums">
                {s.rank ? s.rank.lp : 0}
                <span className="ml-1 text-base text-zinc-500">LP</span>
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {formatStatValue("winrate", s.winrate)} WR · {s.games} partidas
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
