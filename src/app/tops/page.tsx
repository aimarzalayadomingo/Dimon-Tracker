// Pàgina "/tops": qui lidera cada estadística. Clicant-ne una, es veu el rànquing sencer.

import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { formatStatValue, STAT_KEYS, STATS, statLeader } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../data.ts";

export default function TopsPage() {
  return (
    <>
      <PageTitle title="Tops" subtitle="Quién lidera cada estadística. Haz clic para ver el ranking completo." />
      <Suspense fallback={<Loading />}>
        <TopsGrid />
      </Suspense>
    </>
  );
}

async function TopsGrid() {
  const stats = await loadPlayerStats();
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {/* Una targeta per a cada entrada de STATS: si n'afegim una, sortirà aquí sola. */}
      {STAT_KEYS.map((key) => {
        const leader = statLeader(stats, key);
        return (
          <Link
            key={key}
            href={`/tops/${key}`}
            className="group rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-gold"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{STATS[key].label}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums text-gold">
              {leader ? formatStatValue(key, leader.value) : "—"}
            </p>
            <p className="mt-1 font-medium">{leader ? `👑 ${leader.player.gameName}` : "Nadie todavía"}</p>
            <p className="mt-4 text-xs text-zinc-500 group-hover:text-gold">Ver el ranking →</p>
          </Link>
        );
      })}
    </div>
  );
}
