// La posició en un rànquing: una medalla rodona. El podi, tenyit d'or, plata i bronze.

const PODIUM: Record<number, string> = {
  1: "bg-gold/15 text-gold ring-gold/50",
  2: "bg-silver/10 text-silver ring-silver/40",
  3: "bg-bronze/15 text-bronze ring-bronze/50",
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
