// Pàgina "/graficas": LP guanyats i perduts per cada jugador en el període triat.
// El període va a l'adreça (?periodo=1m): així es pot compartir l'enllaç i el botó enrere funciona.

import Link from "next/link";
import { Suspense } from "react";
import { seriesColor } from "@/components/chartColors.ts";
import { LpBalance } from "@/components/LpBalance.tsx";
import { LpChart } from "@/components/LpChart.tsx";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { formatLpChange, DEFAULT_LP_PERIOD, isLpPeriodKey, LP_PERIODS, type LpPeriodKey } from "@/domain/lpHistory.ts";
import { loadLpCharts } from "../data.ts";

export default function ChartsPage({ searchParams }: PageProps<"/graficas">) {
  return (
    <>
      <PageTitle title="Gráficas" subtitle="LP ganados y perdidos por cada uno" />
      {/* searchParams (el que va després del ? a l'adreça) només es coneix quan arriba la visita: va dins de Suspense */}
      <Suspense fallback={<Loading />}>
        <Charts searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Charts({ searchParams }: Pick<PageProps<"/graficas">, "searchParams">) {
  const { periodo } = await searchParams;
  const period: LpPeriodKey = isLpPeriodKey(periodo) ? periodo : DEFAULT_LP_PERIOD;
  const { since, from, to, series } = await loadLpCharts(period);
  const withData = series.filter((s) => s.points.length > 0);
  const label = LP_PERIODS.find((p) => p.key === period)?.label ?? "";

  return (
    <div className="space-y-10">
      <PeriodPicker active={period} />

      {from > since && (
        <p className="text-sm text-zinc-500">
          Los LP se guardan desde el{" "}
          {new Date(from).toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "Europe/Madrid" })}: Riot
          no da el historial, solo el rango actual.
        </p>
      )}

      <section>
        <SectionTitle title="Balance de LP" hint={label} />
        <div className="rounded-2xl border border-line bg-panel p-3 sm:p-4">
          <LpBalance series={series} />
        </div>
      </section>

      <section>
        <SectionTitle title="Evolución" hint="Pasa el ratón por encima para ver los LP de cada uno" />
        <div className="rounded-2xl border border-line bg-panel p-4">
          {withData.length === 0 ? (
            <p className="py-10 text-center text-zinc-500">Todavía no hay datos de LP para este periodo.</p>
          ) : (
            <>
              <LpChart
                from={from}
                to={to}
                series={withData.map((s) => ({
                  id: s.player.puuid,
                  name: s.player.gameName,
                  color: seriesColor(s.colorIndex),
                  points: s.points,
                }))}
              />
              {/* Llegenda: quin color és cada jugador */}
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
                {withData.map((s) => (
                  <li key={s.player.puuid} className="flex items-center gap-2">
                    <span className="h-0.5 w-4 rounded-full" style={{ background: seriesColor(s.colorIndex) }} />
                    <span className="text-zinc-300">{s.player.gameName}</span>
                    {s.summary && (
                      <span className="font-stat text-xs text-zinc-500 tabular-nums">{formatLpChange(s.summary.lp)}</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function PeriodPicker({ active }: { active: LpPeriodKey }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Periodo">
      {LP_PERIODS.map((p) => (
        <Link
          key={p.key}
          href={`/graficas?periodo=${p.key}`}
          scroll={false}
          className={`rounded-full px-4 py-1.5 font-display text-base font-bold tracking-wide uppercase transition ${
            p.key === active ? "bg-accent text-ink" : "border border-line text-zinc-400 hover:border-accent hover:text-accent"
          }`}
        >
          {p.label}
        </Link>
      ))}
    </nav>
  );
}

function SectionTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-display text-2xl font-extrabold tracking-wide uppercase">{title}</h2>
      <p className="text-xs text-zinc-500">{hint}</p>
    </div>
  );
}
