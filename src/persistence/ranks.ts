import type { RankPoint } from "../domain/lpHistory.ts";
import { QUEUES, type Queue } from "../domain/queues.ts";
import { isDivision, isTier, type Rank, type RankedStanding } from "../domain/rank.ts";
import type { RankSnapshot } from "../domain/types.ts";
import type { Db } from "./db.ts";

interface RankRow {
  tier: string | null;
  division: string | null;
  lp: number;
  wins: number;
  losses: number;
  recorded_at: string;
}

function getLatestRow(db: Db, puuid: string, queue: Queue): RankRow | undefined {
  return db
    .prepare(
      `SELECT tier, division, lp, wins, losses, recorded_at FROM rank_snapshots
       WHERE puuid = ? AND queue_id = ? ORDER BY recorded_at DESC, id DESC LIMIT 1`,
    )
    .get(puuid, QUEUES[queue].queueId) as unknown as RankRow | undefined;
}

function toRank(row: RankRow): Rank | null {
  if (row.tier === null || !isTier(row.tier)) return null;
  const division = row.division !== null && isDivision(row.division) ? row.division : null;
  return { tier: row.tier, division, lp: row.lp };
}

/** Les fotos del rang d'un jugador des de `since`, de la més antiga a la més nova (per als LP guanyats). */
export function getRankHistory(db: Db, puuid: string, queue: Queue, since: Date): RankPoint[] {
  const rows = db
    .prepare(
      `SELECT tier, division, lp, wins, losses, recorded_at FROM rank_snapshots
       WHERE puuid = ? AND queue_id = ? AND recorded_at >= ? ORDER BY recorded_at, id`,
    )
    .all(puuid, QUEUES[queue].queueId, since.toISOString()) as unknown as RankRow[];
  return rows.map((row) => ({ rank: toRank(row), wins: row.wins, losses: row.losses, at: new Date(row.recorded_at) }));
}

/** L'últim rang desat en una cua. null si no en tenim cap o si l'últim és "sense rang". */
export function getLatestRank(db: Db, puuid: string, queue: Queue): RankSnapshot | null {
  const row = getLatestRow(db, puuid, queue);
  if (!row || row.tier === null || !isTier(row.tier)) return null;
  const division = row.division !== null && isDivision(row.division) ? row.division : null;
  return {
    tier: row.tier,
    division,
    lp: row.lp,
    wins: row.wins,
    losses: row.losses,
    recordedAt: new Date(row.recorded_at),
  };
}

/**
 * Desa el rang d'una cua només si és diferent de l'últim desat en aquella cua (o si no n'hi ha cap).
 * `standing` null vol dir "sense rang" (p. ex. després del reinici de temporada).
 * Retorna true si ha desat una fila nova.
 */
export function saveRankIfChanged(
  db: Db,
  puuid: string,
  queue: Queue,
  standing: RankedStanding | null,
  now: Date = new Date(),
): boolean {
  const last = getLatestRow(db, puuid, queue);
  const next = {
    tier: standing?.tier ?? null,
    division: standing?.division ?? null,
    lp: standing?.lp ?? 0,
    wins: standing?.wins ?? 0,
    losses: standing?.losses ?? 0,
  };
  const unchanged =
    last !== undefined &&
    last.tier === next.tier &&
    last.division === next.division &&
    last.lp === next.lp &&
    last.wins === next.wins &&
    last.losses === next.losses;
  if (unchanged) return false;

  db.prepare(
    `INSERT INTO rank_snapshots (puuid, queue_id, tier, division, lp, wins, losses, recorded_at)
     VALUES (:puuid, :queueId, :tier, :division, :lp, :wins, :losses, :recordedAt)`,
  ).run({ puuid, queueId: QUEUES[queue].queueId, ...next, recordedAt: now.toISOString() });
  return true;
}
