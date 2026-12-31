// Pàgina "/": el rànquing principal. Clicant un jugador, s'hi despleguen les últimes 5 partides.

import { Suspense } from "react";
import { LpDelta } from "@/components/LpDelta.tsx";
import { MatchCard } from "@/components/MatchCard.tsx";
import { Loading, PageTitle } from "@/components/PageTitle.tsx";
import { Podium } from "@/components/Podium.tsx";
import { Position } from "@/components/Position.tsx";
import { PositionChange } from "@/components/PositionChange.tsx";
import { ProfileLinks } from "@/components/ProfileLinks.tsx";
import { RankBadge } from "@/components/RankBadge.tsx";
import { StatValue, WinrateBar } from "@/components/StatValue.tsx";
import { rankLeaderboard } from "@/domain/leaderboards.ts";
import { loadPlayers, POSITION_WINDOW_HOURS, type PlayerRow } from "./data.ts";
import { getDdragonVersion } from "./ddragon.ts";
import { getQueue } from "./queue.ts";

export default function RankingPage() {
  return (
    <>
      <PageTitle title="Ranking" subtitle="Clic en un jugador para ver sus últimas partidas" />
      {/* Suspense: mentre la llista es prepara, es mostra el "fallback". */}
      <Suspense fallback={<Loading />}>
        <RankingList />
      </Suspense>
    </>
  );
}

// Les columnes de la llista. Es fan servir a la capçalera i a cada fila, perquè quadrin.
const COLUMNS =
  "grid grid-cols-[2.5rem_1fr_auto_auto] items-center gap-x-4 md:grid-cols-[2.5rem_1fr_11rem_8rem_4.5rem_4.5rem_3rem_1.5rem]";

async function RankingList() {
  const queue = await getQueue(); // SoloQ o Flex, segons la galeta
  const [players, version] = await Promise.all([loadPlayers(queue), getDdragonVersion()]);
  if (players.length === 0) return <p className="text-zinc-500">Todavía no hay jugadores. Ejecuta el recolector.</p>;

  // Ordenem per rang i recuperem la fila sencera (partides, LP d'avui) de cada jugador.
  const rowByPuuid = new Map(players.map((p) => [p.stats.player.puuid, p]));
  const ordered = rankLeaderboard(players.map((p) => p.stats));

  return (
    <div>
      <Podium top={ordered.slice(0, 3)} />
      <div className={`${COLUMNS} hidden px-5 pb-2 text-xs font-semibold tracking-widest text-zinc-600 uppercase md:grid`}>
        <span>#</span>
        <span>Jugador</span>
        <span>Rango</span>
        <span>Winrate</span>
        <span className="text-right">KDA</span>
        <span className="text-right">Partidas</span>
        <span className="text-right" title="LP ganados o perdidos hoy">Hoy</span>
        <span />
      </div>
      <div className="space-y-2">
        {ordered.map((stats, i) => (
          <PlayerItem
            key={stats.player.puuid}
            position={i + 1}
            row={rowByPuuid.get(stats.player.puuid)!}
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
  const { stats, recentMatches, lpToday, positionChange } = row;
  return (
    <details
      name="ranking"
      className="group overflow-hidden rounded-2xl border border-line bg-panel transition open:border-accent/30 open:bg-panel/80"
    >
      <summary className="cursor-pointer list-none transition hover:bg-white/[0.02] [&::-webkit-details-marker]:hidden">
        <div className={`${COLUMNS} px-5 py-3.5`}>
          {/* la posició i, a sota, les que ha pujat o baixat en les últimes 24 h */}
          <span className="flex flex-col items-center gap-1">
            <Position value={position} />
            <PositionChange value={positionChange} hours={POSITION_WINDOW_HOURS} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold group-open:text-accent">{stats.player.gameName}</p>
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
          {/* LP d'avui, petit, a la dreta */}
          <span className="text-right text-sm" title="LP ganados o perdidos hoy">
            <LpDelta value={lpToday} />
            <span className="block text-[10px] font-semibold tracking-widest text-zinc-600 uppercase md:hidden">hoy</span>
          </span>
          {/* la fletxa gira quan el desplegable està obert */}
          <span className="hidden size-6 items-center justify-center rounded-full bg-white/[0.04] text-xs text-zinc-500 transition group-open:rotate-180 group-open:text-accent md:flex">▾</span>
        </div>
      </summary>

      <div className="border-t border-line px-5 pt-4 pb-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-sm font-bold tracking-widest text-zinc-500 uppercase">Últimas partidas</p>
          <ProfileLinks riotId={stats.player} />
        </div>
        {recentMatches.length === 0 ? (
          <p className="text-sm text-zinc-500">Todavía no hay partidas desde el inicio de la competición.</p>
        ) : (
          <div className="space-y-1.5">
            {recentMatches.map((m) => (
              <MatchCard key={m.matchId} match={m} version={version} />
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
