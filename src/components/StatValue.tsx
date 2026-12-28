// Una estadística formatada. El winrate canvia de color segons si és bo o dolent.

import { formatStatValue, type StatKey } from "@/domain/leaderboards.ts";

function winrateColor(value: number): string {
  if (value >= 0.55) return "text-emerald-400";
  if (value < 0.5) return "text-red-400";
  return "text-zinc-100";
}

export function StatValue({ stat, value }: { stat: StatKey; value: number | null }) {
  const color = stat === "winrate" && value !== null ? winrateColor(value) : "text-zinc-100";
  return <span className={`tabular-nums ${color}`}>{formatStatValue(stat, value)}</span>;
}
