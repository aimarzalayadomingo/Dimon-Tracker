// Pàgina "/tops": qui lidera cada estadística. Clicant-ne una, es veu el rànquing sencer.

import Link from "next/link";
import { Suspense } from "react";
import { formatStatValue, STAT_KEYS, STATS, statLeader } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../data.ts";

export default function TopsPage() {
  return (
    <main>
      <h2>Tops</h2>
      <Suspense fallback={<p>Carregant...</p>}>
        <TopsList />
      </Suspense>
    </main>
  );
}

async function TopsList() {
  const stats = await loadPlayerStats();
  return (
    <table border={1} cellPadding={6}>
      <thead>
        <tr>
          <th>Estadística</th>
          <th>Líder</th>
          <th>Valor</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {/* Una fila per a cada entrada de STATS: si n'afegim una, sortirà aquí sola. */}
        {STAT_KEYS.map((key) => {
          const leader = statLeader(stats, key);
          return (
            <tr key={key}>
              <td>{STATS[key].label}</td>
              <td>{leader ? leader.player.name : "—"}</td>
              <td>{leader ? formatStatValue(key, leader.value) : "—"}</td>
              <td>
                <Link href={`/tops/${key}`}>Veure el rànquing</Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
