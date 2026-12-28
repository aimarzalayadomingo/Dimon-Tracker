// Pàgina "/": el rànquing principal, ordenat per rang.

import Link from "next/link";
import { Suspense } from "react";
import { OpggLink } from "@/components/OpggLink.tsx";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { Position } from "@/components/Position.tsx";
import { RankBadge } from "@/components/RankBadge.tsx";
import { StatValue } from "@/components/StatValue.tsx";
import { rankLeaderboard } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "./data.ts";

export default function RankingPage() {
  return (
    <>
      <PageTitle title="Ranking" subtitle="Solo/Duo · se actualiza solo cada 5 minutos" />
      {/* Suspense: mentre la taula es prepara, es mostra el "fallback". */}
      <Suspense fallback={<Loading />}>
        <RankingTable />
      </Suspense>
    </>
  );
}

// Un component és una funció que retorna HTML. Aquest és "async" perquè ha d'esperar les dades.
async function RankingTable() {
  const stats = await loadPlayerStats();
  if (stats.length === 0) {
    return <p className="text-zinc-400">Todavía no hay jugadores. Ejecuta el recolector.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Jugador</th>
            <th className="px-4 py-3">Rango</th>
            <th className="px-4 py-3 text-right">Partidas</th>
            <th className="px-4 py-3 text-right">Winrate</th>
            <th className="px-4 py-3 text-right">KDA</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {/* .map() crea una fila <tr> per a cada jugador. "key" ajuda React a distingir-les. */}
          {rankLeaderboard(stats).map((s, i) => (
            <tr key={s.player.puuid} className="transition hover:bg-zinc-800/50">
              <td className="px-4 py-3">
                <Position value={i + 1} />
              </td>
              <td className="px-4 py-3">
                <Link href={`/jugador/${s.player.puuid}`} className="font-semibold hover:text-gold">
                  {s.player.gameName}
                </Link>
                <span className="ml-1 text-xs text-zinc-500">#{s.player.tagLine}</span>
              </td>
              <td className="px-4 py-3">
                <RankBadge rank={s.rank} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{s.games}</td>
              <td className="px-4 py-3 text-right">
                <StatValue stat="winrate" value={s.winrate} />
              </td>
              <td className="px-4 py-3 text-right">
                <StatValue stat="kda" value={s.kda} />
              </td>
              <td className="px-4 py-3 text-right">
                <OpggLink riotId={s.player} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
