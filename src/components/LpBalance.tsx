// Balance de LP del període: una barra per jugador que surt del mig,
// cap a la dreta (verda) si n'ha guanyat i cap a l'esquerra (vermella) si n'ha perdut.

import type { LpChartSeries } from "@/app/data.ts";
import { formatLpChange } from "@/domain/lpHistory.ts";
import { seriesColor } from "./chartColors.ts";

export function LpBalance({ series }: { series: LpChartSeries[] }) {
  // De qui n'ha guanyat més a qui n'ha perdut més; els que no tenen dades, al final.
  const sorted = [...series].sort((a, b) => (b.summary?.lp ?? -Infinity) - (a.summary?.lp ?? -Infinity));
  // La barra més llarga ocupa mitja amplada; la resta, en proporció.
  const max = Math.max(1, ...series.map((s) => Math.abs(s.summary?.lp ?? 0)));

  return (
    <div className="space-y-1">
      {sorted.map(({ player, colorIndex, summary }) => {
        const lp = summary?.lp ?? 0;
        const half = (Math.abs(lp) / max) * 50; // % de l'amplada total
        const games = summary ? `${summary.wins}V ${summary.losses}D` : "";
        return (
          <div
            key={player.puuid}
            title={summary ? `${player.gameName}: ${formatLpChange(lp)} LP (${games})` : `${player.gameName}: sin datos`}
            className="grid grid-cols-[minmax(0,9rem)_1fr_5.5rem] items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-white/[0.03] sm:grid-cols-[minmax(0,12rem)_1fr_7rem]"
          >
            <span className="flex min-w-0 items-center gap-2">
              {/* el color del jugador, el mateix que al gràfic d'evolució */}
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(colorIndex) }} />
              <span className="truncate text-sm font-semibold">{player.gameName}</span>
            </span>

            <span className="relative h-3">
              {/* l'eix del 0, al mig */}
              <span className="absolute inset-y-[-4px] left-1/2 w-px bg-zinc-600" />
              {lp > 0 && (
                <span className="absolute inset-y-0 left-1/2 rounded-r-[4px] bg-win" style={{ width: `${half}%` }} />
              )}
              {lp < 0 && (
                <span className="absolute inset-y-0 right-1/2 rounded-l-[4px] bg-loss" style={{ width: `${half}%` }} />
              )}
            </span>

            <span className="text-right font-stat tabular-nums">
              {summary ? (
                <>
                  <span className="font-bold text-zinc-100">{formatLpChange(lp)}</span>
                  <span className="ml-1 text-xs text-zinc-500">LP</span>
                  <span className="block text-[11px] text-zinc-500">{games}</span>
                </>
              ) : (
                <span className="text-xs text-zinc-600">Sin datos</span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
