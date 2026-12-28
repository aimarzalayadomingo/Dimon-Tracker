// Una estadística formatada, i la barra de winrate.

import { formatStatValue, type StatKey } from "@/domain/leaderboards.ts";

export function StatValue({ stat, value }: { stat: StatKey; value: number | null }) {
  return <span className="tabular-nums">{formatStatValue(stat, value)}</span>;
}

/** El winrate amb una barra: verda si està per sobre del 50 %, vermella si està per sota. */
export function WinrateBar({ value }: { value: number | null }) {
  if (value === null) return <span className="text-zinc-600">—</span>;
  const color = value >= 0.5 ? "bg-win" : "bg-loss";
  return (
    <span className="block">
      <span className="font-display text-lg font-semibold tabular-nums">{formatStatValue("winrate", value)}</span>
      <span className="relative mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-line">
        <span className={`absolute inset-y-0 left-0 rounded-full ${color}`} style={{ width: `${value * 100}%` }} />
        {/* la marca del 50 % */}
        <span className="absolute inset-y-0 left-1/2 w-px bg-ink" />
      </span>
    </span>
  );
}
