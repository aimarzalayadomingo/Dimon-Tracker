// Pàgina "/tops/[stat]": el rànquing sencer d'una estadística, com un gràfic de barres.
// Els claudàtors fan que la ruta sigui dinàmica: /tops/kda, /tops/winrate... són la MATEIXA
// pàgina, i el tros de l'adreça arriba a `params.stat`.

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { Position } from "@/components/Position.tsx";
import { isStatKey, STAT_KEYS, STATS, statLeaderboard, type StatKey } from "@/domain/leaderboards.ts";
import { formatStatValue } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../../data.ts";
import { getQueue } from "../../queue.ts";

// Diu a Next.js quins valors de [stat] existeixen, perquè pugui preparar la part fixa de cada pàgina.
export function generateStaticParams() {
  return STAT_KEYS.map((stat) => ({ stat }));
}

export default async function StatPage({ params }: PageProps<"/tops/[stat]">) {
  const { stat } = await params;
  if (!isStatKey(stat)) notFound(); // /tops/qualsevolcosa → pàgina 404

  return (
    <>
      <Link href="/tops" className="text-sm text-zinc-500 hover:text-accent">
        ← Todos los tops
      </Link>
      <div className="mt-4">
        <PageTitle title={STATS[stat].label} subtitle={STATS[stat].hint} />
      </div>
      <Suspense fallback={<Loading />}>
        <StatBars stat={stat} />
      </Suspense>
    </>
  );
}

// Els components reben dades amb "props", com els paràmetres d'una funció: <StatBars stat="kda" />
async function StatBars({ stat }: { stat: StatKey }) {
  const entries = statLeaderboard(await loadPlayerStats(await getQueue()), stat);
  // La barra més llarga és la del primer; les altres, en proporció.
  const max = Math.max(...entries.map((e) => e.value ?? 0), 0);

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => {
        const width = max > 0 && entry.value !== null ? (entry.value / max) * 100 : 0;
        return (
          <div key={entry.player.puuid} className={`grid grid-cols-[2.5rem_1fr] items-center gap-4 rounded-2xl border bg-panel px-5 py-3.5 ${i === 0 ? "border-accent/30" : "border-line"}`}>
            <Position value={i + 1} />
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="truncate font-semibold">{entry.player.gameName}</span>
                <span className={`font-display text-2xl font-bold tabular-nums ${i === 0 ? "text-accent" : ""}`}>
                  {formatStatValue(stat, entry.value)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                <div className={`h-full rounded-full ${i === 0 ? "bg-accent" : "bg-zinc-500"}`} style={{ width: `${width}%` }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
