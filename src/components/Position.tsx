// El número de posició, gran com en un marcador. El podi va ple; la resta, només amb el contorn.

const PODIUM: Record<number, string> = {
  1: "text-volt",
  2: "text-zinc-200",
  3: "text-orange-300",
};

export function Position({ value }: { value: number }) {
  const style = PODIUM[value] ?? "text-outline";
  return (
    <span className={`font-display text-4xl leading-none font-extrabold italic tabular-nums ${style}`}>{value}</span>
  );
}
