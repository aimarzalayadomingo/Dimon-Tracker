// LP guanyats o perduts: "+18" en verd, "−12" en vermell, "0" en gris.

import { formatLpChange } from "@/domain/lpHistory.ts";

export function LpDelta({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null) return <span className={`text-zinc-700 ${className}`}>—</span>;
  const tone = value > 0 ? "text-win" : value < 0 ? "text-loss" : "text-zinc-600";
  return <span className={`font-stat font-semibold tabular-nums ${tone} ${className}`}>{formatLpChange(value)}</span>;
}
