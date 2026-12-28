// Pàgina "/": el rànquing principal. Clicant un jugador, s'hi despleguen les últimes 5 partides.

import { Suspense } from "react";
import { MatchCard } from "@/components/MatchCard.tsx";
import { OpggLink } from "@/components/OpggLink.tsx";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { Position } from "@/components/Position.tsx";
import { RankBadge, TierStripe } from "@/components/RankBadge.tsx";
import { StatValue, WinrateBar } from "@/components/StatValue.tsx";
import { rankLeaderboard } from "@/domain/leaderboards.ts";
import { loadPlayers, type PlayerRow } from "./data.ts";
import { getDdragonVersion } from "./ddragon.ts";

export default function RankingPage() {
  return (
    <>
      <PageTitle title="Ranking" subtitle="Solo/Duo · clic en un jugador para ver sus últimas partidas" />
      {/* Suspense: mentre la llista es prepara, es mostra el "fallback". */}
      <Suspense fallback={<Loading />}>
        <RankingList />
      </Suspense>
    </>
  );
}

// Les columnes de la llista. Es fan servir a la capçalera i a cada fila, perquè quadrin.
const COLUMNS = "grid grid-cols-[3rem_1fr_auto] items-center gap-x-4 md:grid-cols-[3.5rem_1fr_9rem_8rem_4.5rem_4.5rem_1.5rem]";

async function RankingList() {
  const [players, version] = await Promise.all([loadPlayers(), getDdragonVersion()]);
  if (players.length === 0) return <p className="text-zinc-500">Todavía no hay jugadores. Ejecuta el recolector.</p>;

  // Ordenem per rang i recuperem les partides de cada jugador.
  const matchesByPuuid = new Map(players.map((p) => [p.stats.player.puuid, p.recentMatches]));
  const ordered = rankLeaderboard(players.map((p) => p.stats));

  return (
    <div>
      <div className={`${COLUMNS} hidden px-4 pb-2 text-xs font-semibold tracking-widest text-zinc-600 uppercase md:grid`}>
        <span>#</span>
        <span>Jugador</span>
        <span>Rango</span>
        <span>Winrate</span>
        <span className="text-right">KDA</span>
        <span className="text-right">Partidas</span>
        <span />
      </div>
      <div className="space-y-1.5">
        {ordered.map((stats, i) => (
          <PlayerItem
            key={stats.player.puuid}
            position={i + 1}
            row={{ stats, recentMatches: matchesByPuuid.get(stats.player.puuid) ?? [] }}
            version={version}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Un jugador com a desplegable. <details> és un element d'HTML que ja ho fa sol, sense JavaScript:
 *  - <summary> és la part que sempre es veu (la fila); clicant-la, s'obre o es tanca.
 *  - la resta és el que es desplega (les partides).
 * name="ranking": tots els <details> amb el mateix nom formen un grup, i només n'hi pot haver un d'obert.
 */
function PlayerItem({ position, row, version }: { position: number; row: PlayerRow; version: string }) {
  const { stats, recentMatches } = row;
  return (
    <details name="ranking" className="group border border-line bg-panel open:border-zinc-600">
      <summary className="flex cursor-pointer list-none items-stretch transition hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
        <TierStripe rank={stats.rank} />
        <div className={`${COLUMNS} flex-1 px-4 py-3`}>
          <Position value={position} />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold group-open:text-volt">{stats.player.gameName}</p>
            <p className="text-xs text-zinc-600">#{stats.player.tagLine}</p>
          </div>
          <RankBadge rank={stats.rank} />
          <div className="hidden md:block">
            <WinrateBar value={stats.winrate} />
          </div>
          <span className="hidden text-right font-display text-lg font-semibold md:block">
            <StatValue stat="kda" value={stats.kda} />
          </span>
          <span className="hidden text-right font-display text-lg font-semibold text-zinc-400 md:block">
            {stats.games}
          </span>
          {/* la fletxa gira quan el desplegable està obert */}
          <span className="hidden text-zinc-600 transition group-open:rotate-180 md:block">▾</span>
        </div>
      </summary>

      <div className="border-t border-line px-4 pt-3 pb-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-sm font-bold tracking-widest text-zinc-500 uppercase">Últimas partidas</p>
          <OpggLink riotId={stats.player} />
        </div>
        {recentMatches.length === 0 ? (
          <p className="text-sm text-zinc-500">Todavía no hay partidas desde el inicio de la competición.</p>
        ) : (
          <div className="space-y-1">
            {recentMatches.map((m) => (
              <MatchCard key={m.matchId} match={m} version={version} />
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
