// El número de posició d'un rànquing. Els tres primers, amb colors de medalla.

const MEDALS: Record<number, string> = {
  1: "bg-amber-400 text-zinc-950", // or
  2: "bg-slate-300 text-zinc-950", // plata
  3: "bg-orange-500 text-zinc-950", // bronze
};

export function Position({ value }: { value: number }) {
  const style = MEDALS[value] ?? "bg-zinc-800 text-zinc-400";
  return (
    <span className={`inline-flex size-7 items-center justify-center rounded-full text-xs font-bold ${style}`}>
      {value}
    </span>
  );
}
