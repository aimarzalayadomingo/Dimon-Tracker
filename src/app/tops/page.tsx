// Pàgina "/tops": qui lidera cada estadística. Clicant-ne una, es veu el rànquing sencer.

import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { formatStatValue, STAT_KEYS, STATS, statLeader } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../data.ts";

export default function TopsPage() {
  return (
    <>
      <PageTitle title="Tops" subtitle="Quién lidera cada estadística" />
      <Suspense fallback={<Loading />}>
        <TopsGrid />
      </Suspense>
    </>
  );
}

async function TopsGrid() {
  const stats = await loadPlayerStats();
  return (
    <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      {/* Una casella per a cada entrada de STATS: si n'afegim una, sortirà aquí sola. */}
      {STAT_KEYS.map((key, i) => {
        const leader = statLeader(stats, key);
        return (
          <Link key={key} href={`/tops/${key}`} className="group relative bg-panel p-5 transition hover:bg-ink">
            <span className="absolute top-4 right-5 font-display text-sm font-bold text-zinc-700 tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="font-display text-sm font-bold tracking-widest text-volt uppercase">{STATS[key].label}</p>
            <p className="mt-2 font-display text-5xl leading-none font-extrabold italic tabular-nums">
              {leader ? formatStatValue(key, leader.value) : "—"}
            </p>
            <p className="mt-3 truncate font-semibold">{leader ? leader.player.gameName : "Nadie todavía"}</p>
            <p className="mt-1 text-xs text-zinc-600">{STATS[key].hint}</p>
            <span className="absolute right-5 bottom-4 text-zinc-700 transition group-hover:translate-x-1 group-hover:text-volt">
              →
            </span>
          </Link>
        );
      })}
    </div>
  );
}
