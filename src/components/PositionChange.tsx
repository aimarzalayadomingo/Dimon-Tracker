// Posicions pujades o baixades al rànquing: "▲2" en verd, "▼1" en vermell. Res si no s'ha mogut.

export function PositionChange({ value, hours }: { value: number | null; hours: number }) {
  if (value === null || value === 0) return null;
  const up = value > 0;
  return (
    <span
      title={`${up ? "Sube" : "Baja"} ${Math.abs(value)} ${Math.abs(value) === 1 ? "posición" : "posiciones"} en las últimas ${hours} h`}
      className={`font-stat text-[11px] leading-none font-bold tabular-nums ${up ? "text-win" : "text-loss"}`}
    >
      {up ? "▲" : "▼"}
      {Math.abs(value)}
    </span>
  );
}
