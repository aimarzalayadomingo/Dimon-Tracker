// D'on treuen les dades les pàgines. Fa el mateix que scripts/standings.ts:
// base de dades → objectes del domini → estadístiques calculades.
// (Aquest fitxer no és cap pàgina: a src/app/ només són pàgines els que es diuen page.tsx.)

import { connection } from "next/server";
import { getSeasonStart } from "@/config.ts";
import { computeAllPlayerStats, type PlayerStats } from "@/domain/leaderboards.ts";
import {
  lpSeries,
  periodStart,
  periodSummary,
  type LpPeriodKey,
  type LpPoint,
  type PeriodSummary,
} from "@/domain/lpHistory.ts";
import { positionChanges } from "@/domain/positions.ts";
import type { Queue } from "@/domain/queues.ts";
import { startOfDay } from "@/domain/time.ts";
import type { MatchSummary, Player } from "@/domain/types.ts";
import { getSharedDatabase } from "@/persistence/db.ts";
import { loadAllPlayerData } from "@/persistence/playerData.ts";
import { listPlayers } from "@/persistence/players.ts";
import { getRankHistory } from "@/persistence/ranks.ts";

export interface PlayerRow {
  stats: PlayerStats;
  recentMatches: MatchSummary[]; // les 5 últimes, per al desplegable
  lpToday: number | null; // LP guanyats o perduts avui; null si no tenim cap rang
  positionChange: number | null; // posicions pujades (+) o baixades (−) en les últimes 24 h; null si no el seguíem
}

/** Des de quan es compten les posicions guanyades o perdudes. */
export const POSITION_WINDOW_HOURS = 24;

/** Tots els jugadors d'una cua, amb les estadístiques, les últimes 5 partides, els LP d'avui i les posicions. */
export async function loadPlayers(queue: Queue): Promise<PlayerRow[]> {
  // "Espera't que arribi una visita de veritat abans de continuar."
  // Sense això, Next.js llegiria la base de dades un sol cop en compilar la web
  // i mostraria sempre aquella foto, encara que el recol·lector l'actualitzi.
  await connection();
  const db = getSharedDatabase();
  const seasonStart = getSeasonStart();
  const now = new Date();
  const today = startOfDay(now);
  const all = loadAllPlayerData(db, queue, seasonStart);
  const stats = computeAllPlayerStats(all); // mateix ordre que `all`
  const histories = all.map((data) => getRankHistory(db, data.player.puuid, queue, seasonStart));
  const positions = positionChanges(
    all.map((data, i) => ({ id: data.player.puuid, gameName: data.player.gameName, current: data.rank, history: histories[i] })),
    new Date(now.getTime() - POSITION_WINDOW_HOURS * 60 * 60 * 1000),
  );
  return all.map((data, i) => ({
    stats: stats[i],
    recentMatches: data.matches.slice(0, 5),
    lpToday: periodSummary(histories[i], today)?.lp ?? null,
    positionChange: positions.get(data.player.puuid) ?? null,
  }));
}

/** Només les estadístiques (per a les pàgines de tops). */
export async function loadPlayerStats(queue: Queue): Promise<PlayerStats[]> {
  return (await loadPlayers(queue)).map((p) => p.stats);
}

export interface LpChartSeries {
  player: Player;
  colorIndex: number; // sempre el mateix per a cada jugador (ordre en què es va afegir)
  summary: PeriodSummary | null;
  points: LpPoint[];
}

export interface LpCharts {
  since: number; // inici del període triat (ms)
  from: number; // inici de l'eix del temps (ms)
  to: number; // final (ara)
  series: LpChartSeries[];
}

/** Les dades de la pàgina de gràfiques per al període triat. */
export async function loadLpCharts(period: LpPeriodKey, queue: Queue): Promise<LpCharts> {
  await connection();
  const db = getSharedDatabase();
  const seasonStart = getSeasonStart();
  const now = new Date();
  const since = periodStart(period, now, seasonStart);

  const series = listPlayers(db).map((player, colorIndex) => {
    const history = getRankHistory(db, player.puuid, queue, seasonStart);
    return { player, colorIndex, summary: periodSummary(history, since), points: lpSeries(history, since, now) };
  });

  // Si les dades comencen més tard que el període (p. ex. el recol·lector és nou), l'eix comença on hi ha dades.
  const firstPoint = Math.min(...series.flatMap((s) => s.points.map((p) => p.at)), now.getTime());
  return { since: since.getTime(), from: Math.max(since.getTime(), firstPoint), to: now.getTime(), series };
}
