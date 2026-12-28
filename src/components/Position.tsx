// La posició en un rànquing: una medalla rodona. El podi, tenyit d'or, plata i bronze.

const PODIUM: Record<number, string> = {
  1: "bg-volt/15 text-volt ring-volt/40",
  2: "bg-zinc-300/10 text-zinc-200 ring-zinc-300/30",
  3: "bg-orange-400/10 text-orange-300 ring-orange-400/30",
};

export function Position({ value }: { value: number }) {
  const style = PODIUM[value] ?? "bg-white/[0.03] text-zinc-500 ring-line";
  return (
    <span
      className={`inline-flex size-9 items-center justify-center rounded-full font-display text-lg font-bold tabular-nums ring-1 ${style}`}
    >
      {value}
    </span>
  );
}
