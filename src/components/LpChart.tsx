"use client";
// Gràfic d'evolució dels LP: una línia per jugador, dibuixada en SVG a mà.
// S'executa al navegador perquè reacciona al ratolí:
//  - en passar-hi per sobre, una línia vertical marca el moment i un requadre diu quants LP portava cadascú;
//  - clicant un nom de la llegenda (o una línia), aquell jugador es ressalta i els altres s'apaguen.
//
// Les línies són "en escala": el valor es manté fins al següent canvi de rang, perquè els LP
// no canvien a poc a poc, sinó de cop en acabar cada partida.

import { useEffect, useRef, useState } from "react";
import type { LpPoint } from "@/domain/lpHistory.ts";

export interface ChartSeries {
  id: string;
  name: string;
  color: string;
  total: number | null; // LP guanyats en tot el període, per a la llegenda
  points: LpPoint[];
}

const HEIGHT = 300;
const PAD = { top: 16, right: 16, bottom: 30, left: 48 };

/** Un pas "rodó" per a les línies de l'eix (1, 2, 5, 10, 20, 50...), perquè surtin unes 4 o 5. */
function niceStep(range: number): number {
  const raw = range / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

/** Els LP que portava a l'instant `t`: l'últim punt d'abans. undefined si encara no hi havia dades. */
function valueAt(points: LpPoint[], t: number): number | undefined {
  let value: number | undefined;
  for (const p of points) {
    if (p.at > t) break;
    value = p.change;
  }
  return value;
}

const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

const dayFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" });
const hourFormat = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

export function LpChart({ series, from, to }: { series: ChartSeries[]; from: number; to: number }) {
  // L'amplada real del gràfic en píxels: així el text no s'encongeix al mòbil.
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // ResizeObserver avisa cada cop que canvia la mida de l'element (girar el mòbil, fer la finestra petita...).
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const [hover, setHover] = useState<number | null>(null); // instant on hi ha el ratolí (ms)
  const [selected, setSelected] = useState<string | null>(null); // jugador ressaltat (id), o cap
  // Clicar el que ja està ressaltat el treu.
  const toggle = (id: string) => setSelected((current) => (current === id ? null : id));
  // El ressaltat es dibuixa l'últim, perquè quedi per sobre de les altres línies.
  const drawOrder = selected === null ? series : [...series.filter((s) => s.id !== selected), ...series.filter((s) => s.id === selected)];

  // Escales: passen d'un temps o uns LP a una posició en píxels.
  const span = Math.max(to - from, 1);
  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const all = series.flatMap((s) => s.points.map((p) => p.change));
  let lo = Math.min(0, ...all);
  let hi = Math.max(0, ...all);
  if (lo === hi) [lo, hi] = [-10, 10];
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const x = (t: number) => PAD.left + ((t - from) / span) * innerW;
  const y = (v: number) => PAD.top + ((hi - v) / (hi - lo)) * innerH;

  const yTicks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) yTicks.push(Math.round(v));
  const short = span < 2 * 24 * 60 * 60 * 1000; // menys de 2 dies: posem també l'hora
  const xCount = width < 500 ? 3 : 5;
  const xTicks = Array.from({ length: xCount }, (_, i) => from + (span * i) / (xCount - 1));

  // Camí en escala: M = comença aquí; H = línia horitzontal fins a x; V = línia vertical fins a y.
  const path = (points: LpPoint[]) =>
    points.map((p, i) => (i === 0 ? `M${x(p.at)},${y(p.change)}` : `H${x(p.at)}V${y(p.change)}`)).join("");

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.min(Math.max(e.clientX - rect.left, PAD.left), PAD.left + innerW);
    setHover(from + ((px - PAD.left) / innerW) * span);
  }

  const hoverRows =
    hover === null
      ? []
      : series
          .map((s) => ({ ...s, value: valueAt(s.points, hover) }))
          .filter((s): s is ChartSeries & { value: number } => s.value !== undefined)
          .sort((a, b) => b.value - a.value);
  const hoverLeft = hover === null ? 0 : x(hover);
  const flip = hoverLeft > width * 0.55; // a la dreta, el requadre va a l'esquerra de la línia

  return (
    <div ref={boxRef} className="relative">
      <svg
        width={width}
        height={HEIGHT}
        className="block touch-none select-none"
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label="Evolución de los LP de cada jugador"
      >
        {/* Graella i eix dels LP: discrets, que no robin protagonisme a les línies */}
        {yTicks.map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={PAD.left + innerW}
              y1={y(v)}
              y2={y(v)}
              className={v === 0 ? "stroke-zinc-500" : "stroke-line"}
              strokeDasharray={v === 0 ? undefined : "3 4"}
            />
            <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-zinc-500 font-stat text-[11px]">
              {signed(v)}
            </text>
          </g>
        ))}
        {/* Eix del temps */}
        {xTicks.map((t, i) => (
          <text
            key={t}
            x={x(t)}
            y={HEIGHT - 8}
            textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
            className="fill-zinc-500 font-stat text-[11px]"
          >
            {(short ? hourFormat : dayFormat).format(t)}
          </text>
        ))}

        {/* Les línies dels jugadors */}
        {drawOrder.map((s) => {
          const dimmed = selected !== null && s.id !== selected;
          return (
            <g key={s.id} className="cursor-pointer" onClick={() => toggle(s.id)}>
              {/* Una línia ampla i invisible a sota: és més fàcil encertar-la amb el ratolí o el dit */}
              <path d={path(s.points)} fill="none" stroke="transparent" strokeWidth={12} />
              <path
                d={path(s.points)}
                fill="none"
                stroke={s.color}
                strokeWidth={s.id === selected ? 3 : 2}
                strokeLinejoin="round"
                opacity={dimmed ? 0.15 : 1}
                className="transition-opacity"
              />
            </g>
          );
        })}

        {/* Línia vertical i punts on hi ha el ratolí */}
        {hover !== null && (
          <g>
            <line x1={hoverLeft} x2={hoverLeft} y1={PAD.top} y2={PAD.top + innerH} className="stroke-zinc-400" />
            {hoverRows.filter((s) => selected === null || s.id === selected).map((s) => (
              <circle key={s.id} cx={hoverLeft} cy={y(s.value)} r={4} fill={s.color} strokeWidth={2} className="stroke-panel" />
            ))}
          </g>
        )}
      </svg>

      {/* El requadre amb els valors de tothom en aquell instant */}
      {hover !== null && hoverRows.length > 0 && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-44 rounded-xl border border-line bg-ink/95 px-3 py-2 shadow-xl"
          style={{
            left: hoverLeft,
            transform: flip ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <p className="mb-1 font-stat text-xs text-zinc-400">{hourFormat.format(hover)}</p>
          {hoverRows.map((s) => (
            <p
              key={s.id}
              className={`flex items-center justify-between gap-4 text-sm ${selected !== null && s.id !== selected ? "opacity-40" : ""}`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="truncate text-zinc-200">{s.name}</span>
              </span>
              <span className="font-stat font-semibold text-zinc-100 tabular-nums">{signed(s.value)}</span>
            </p>
          ))}
        </div>
      )}

      {/* Llegenda: quin color és cada jugador. Cada nom és un botó que el ressalta. */}
      <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 text-sm">
        {series.map((s) => {
          const active = s.id === selected;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => toggle(s.id)}
                aria-pressed={active}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 transition ${
                  active
                    ? "border-zinc-300 bg-white/[0.06]"
                    : selected !== null
                      ? "border-transparent opacity-50 hover:opacity-100"
                      : "border-transparent hover:border-line"
                }`}
              >
                <span className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
                <span className="text-zinc-200">{s.name}</span>
                {s.total !== null && <span className="font-stat text-xs text-zinc-500 tabular-nums">{signed(s.total)}</span>}
              </button>
            </li>
          );
        })}
        {selected !== null && (
          <li>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-full px-3 py-1 text-xs font-semibold tracking-wider text-zinc-500 uppercase hover:text-accent"
            >
              Ver todos
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
