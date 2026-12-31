// Pàgina "/tops": qui lidera cada estadística (i qui el segueix). Clicant-ne una, es veu el rànquing sencer.

import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { formatStatValue, STAT_KEYS, STATS, statLeader, statLeaderboard } from "@/domain/leaderboards.ts";
import { loadPlayerStats } from "../data.ts";
import { getQueue } from "../queue.ts";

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
  const stats = await loadPlayerStats(await getQueue());
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {/* Una targeta per a cada entrada de STATS: si n'afegim una, sortirà aquí sola. */}
      {STAT_KEYS.map((key) => {
        const leader = statLeader(stats, key);
        // El 2n i el 3r, si tenen valor.
        const chasers = leader ? statLeaderboard(stats, key).slice(1, 3).filter((e) => e.value !== null) : [];
        return (
          <Link
            key={key}
            href={`/tops/${key}`}
            className="group flex flex-col rounded-2xl border border-line bg-panel p-5 transition hover:-translate-y-0.5 hover:border-accent/40"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl font-extrabold tracking-wider text-accent uppercase">{STATS[key].label}</p>
              <span className="text-zinc-700 transition group-hover:translate-x-0.5 group-hover:text-accent">→</span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-600">{STATS[key].hint}</p>

            <p className="mt-4 font-display text-5xl leading-none font-bold tabular-nums">
              {leader ? formatStatValue(key, leader.value) : "—"}
            </p>
            <p className="mt-1 truncate font-semibold text-zinc-300">{leader ? leader.player.gameName : "Nadie todavía"}</p>

            {chasers.length > 0 && (
              <ol className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
                {chasers.map((e, i) => (
                  <li key={e.player.puuid} className="flex justify-between gap-3 text-zinc-500">
                    <span className="truncate">
                      <span className="mr-2 text-zinc-700">{i + 2}</span>
                      {e.player.gameName}
                    </span>
                    <span className="tabular-nums">{formatStatValue(key, e.value)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Link>
        );
      })}
    </div>
  );
}
