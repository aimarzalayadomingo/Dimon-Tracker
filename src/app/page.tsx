// Pàgina "/": el rànquing principal, ordenat per rang.

import { Suspense } from "react";
import { formatStatValue, rankLeaderboard } from "@/domain/leaderboards.ts";
import { formatRank } from "@/domain/rank.ts";
import { opggUrl } from "@/domain/riotId.ts";
import { loadPlayerStats } from "./data.ts";

export default function RankingPage() {
  return (
    <main>
      <h2>Rànquing</h2>
      {/* Suspense: mentre la taula es prepara, es mostra el "fallback". */}
      <Suspense fallback={<p>Carregant...</p>}>
        <RankingTable />
      </Suspense>
    </main>
  );
}

// Un component és una funció que retorna HTML. Aquest és "async" perquè ha d'esperar les dades.
async function RankingTable() {
  const stats = await loadPlayerStats();
  if (stats.length === 0) return <p>Encara no hi ha jugadors. Executa el recol·lector.</p>;

  return (
    <table border={1} cellPadding={6}>
      <thead>
        <tr>
          <th>#</th>
          <th>Jugador</th>
          <th>Rang</th>
          <th>Partides</th>
          <th>Winrate</th>
          <th>KDA</th>
          <th>OP.GG</th>
        </tr>
      </thead>
      <tbody>
        {/* .map() crea una fila <tr> per a cada jugador. "key" ajuda React a distingir-les. */}
        {rankLeaderboard(stats).map((s, i) => (
          <tr key={s.player.puuid}>
            <td>{i + 1}</td>
            <td>{s.player.name}</td>
            <td>{formatRank(s.rank)}</td>
            <td>{s.games}</td>
            <td>{formatStatValue("winrate", s.winrate)}</td>
            <td>{formatStatValue("kda", s.kda)}</td>
            <td>
              <a href={opggUrl(s.player)} target="_blank" rel="noreferrer">
                Perfil
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
