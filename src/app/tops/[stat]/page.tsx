// Pàgina "/tops/[stat]": el rànquing sencer d'una estadística.
// Els claudàtors fan que la ruta sigui dinàmica: /tops/kda, /tops/winrate i /tops/games
// són la MATEIXA pàgina, i el tros de l'adreça arriba a `params.stat`.

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { Position } from "@/components/Position.tsx";
import { StatValue } from "@/components/StatValue.tsx";
import { isStatKey, STAT_KEYS, STATS, statLeaderboard, type StatKey } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../../data.ts";

// Diu a Next.js quins valors de [stat] existeixen, perquè pugui preparar la part fixa de cada pàgina.
export function generateStaticParams() {
  return STAT_KEYS.map((stat) => ({ stat }));
}

export default async function StatPage({ params }: PageProps<"/tops/[stat]">) {
  const { stat } = await params;
  if (!isStatKey(stat)) notFound(); // /tops/qualsevolcosa → pàgina 404

  return (
    <>
      <Link href="/tops" className="text-sm text-zinc-400 hover:text-gold">
        ← Todos los tops
      </Link>
      <div className="mt-3">
        <PageTitle title={`Ranking de ${STATS[stat].label}`} />
      </div>
      <Suspense fallback={<Loading />}>
        <StatTable stat={stat} />
      </Suspense>
    </>
  );
}

// Els components reben dades amb "props", com els paràmetres d'una funció: <StatTable stat="kda" />
async function StatTable({ stat }: { stat: StatKey }) {
  const stats = await loadPlayerStats();
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="w-16 px-4 py-3">#</th>
            <th className="px-4 py-3">Jugador</th>
            <th className="px-4 py-3 text-right">{STATS[stat].label}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {statLeaderboard(stats, stat).map((entry, i) => (
            <tr key={entry.player.puuid} className={i === 0 ? "bg-gold/10" : "hover:bg-zinc-800/50"}>
              <td className="px-4 py-3">
                <Position value={i + 1} />
              </td>
              <td className="px-4 py-3">
                <Link href={`/jugador/${entry.player.puuid}`} className="font-semibold hover:text-gold">
                  {entry.player.gameName}
                </Link>
              </td>
              <td className="px-4 py-3 text-right text-base font-semibold">
                <StatValue stat={stat} value={entry.value} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
