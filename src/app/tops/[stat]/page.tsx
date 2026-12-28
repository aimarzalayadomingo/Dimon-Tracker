// Pàgina "/tops/[stat]": el rànquing sencer d'una estadística.
// Els claudàtors fan que la ruta sigui dinàmica: /tops/kda, /tops/winrate i /tops/games
// són la MATEIXA pàgina, i el tros de l'adreça arriba a `params.stat`.

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  formatStatValue,
  isStatKey,
  STAT_KEYS,
  STATS,
  statLeaderboard,
  type StatKey,
} from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../../data.ts";

// Diu a Next.js quins valors de [stat] existeixen, perquè pugui preparar la part fixa de cada pàgina.
export function generateStaticParams() {
  return STAT_KEYS.map((stat) => ({ stat }));
}

export default async function StatPage({ params }: PageProps<"/tops/[stat]">) {
  const { stat } = await params;
  if (!isStatKey(stat)) notFound(); // /tops/qualsevolcosa → pàgina 404

  return (
    <main>
      <h2>Rànquing de {STATS[stat].label}</h2>
      <p>
        <Link href="/tops">← Tornar als tops</Link>
      </p>
      <Suspense fallback={<p>Carregant...</p>}>
        <StatTable stat={stat} />
      </Suspense>
    </main>
  );
}

// Els components reben dades amb "props", com els paràmetres d'una funció: <StatTable stat="kda" />
async function StatTable({ stat }: { stat: StatKey }) {
  const stats = await loadPlayerStats();
  return (
    <table border={1} cellPadding={6}>
      <thead>
        <tr>
          <th>#</th>
          <th>Jugador</th>
          <th>{STATS[stat].label}</th>
        </tr>
      </thead>
      <tbody>
        {statLeaderboard(stats, stat).map((entry, i) => (
          <tr key={entry.player.puuid}>
            <td>{i + 1}</td>
            <td>{entry.player.name}</td>
            <td>{formatStatValue(stat, entry.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
