import type { MatchSummary } from "../domain/types.ts";
import type { Db } from "./db.ts";

interface MatchRow {
  match_id: string;
  puuid: string;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  items: string;
  win: number;
  remake: number;
  duration_seconds: number;
  played_at: string;
}

function toMatch(row: MatchRow): MatchSummary {
  return {
    matchId: row.match_id,
    puuid: row.puuid,
    champion: row.champion,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    cs: row.cs,
    items: JSON.parse(row.items) as number[],
    win: row.win === 1,
    remake: row.remake === 1,
    durationSeconds: row.duration_seconds,
    playedAt: new Date(row.played_at),
  };
}

/** Els identificadors de les partides que ja tenim d'un jugador (per no tornar-les a demanar). */
export function getKnownMatchIds(db: Db, puuid: string): Set<string> {
  const rows = db.prepare("SELECT match_id FROM matches WHERE puuid = ?").all(puuid) as unknown as {
    match_id: string;
  }[];
  return new Set(rows.map((r) => r.match_id));
}

export function saveMatch(db: Db, m: MatchSummary): void {
  db.prepare(
    `INSERT OR IGNORE INTO matches
       (match_id, puuid, champion, kills, deaths, assists, cs, items, win, remake, duration_seconds, played_at)
     VALUES
       (:matchId, :puuid, :champion, :kills, :deaths, :assists, :cs, :items, :win, :remake, :durationSeconds, :playedAt)`,
  ).run({
    matchId: m.matchId,
    puuid: m.puuid,
    champion: m.champion,
    kills: m.kills,
    deaths: m.deaths,
    assists: m.assists,
    cs: m.cs,
    items: JSON.stringify(m.items),
    win: m.win ? 1 : 0,
    remake: m.remake ? 1 : 0,
    durationSeconds: m.durationSeconds,
    playedAt: m.playedAt.toISOString(),
  });
}

/** Partides d'un jugador des de `since`, de la més nova a la més antiga. */
export function getMatches(db: Db, puuid: string, since: Date, limit?: number): MatchSummary[] {
  const rows = db
    .prepare(
      `SELECT * FROM matches WHERE puuid = :puuid AND played_at >= :since
       ORDER BY played_at DESC LIMIT :limit`,
    )
    .all({ puuid, since: since.toISOString(), limit: limit ?? -1 }) as unknown as MatchRow[];
  return rows.map(toMatch);
}
