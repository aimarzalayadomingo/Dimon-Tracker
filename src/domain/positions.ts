// Posicions guanyades o perdudes al rànquing des d'un moment del passat.
// Reconstruïm el rànquing d'aquell moment amb les fotos del rang (l'última d'abans de cada jugador)
// i el comparem amb el d'ara. L'ordre és el mateix que el del rànquing principal.

import type { RankPoint } from "./lpHistory.ts";
import { compareRanks, type Rank } from "./rank.ts";

/** El rang que tenia a l'instant `t`. undefined si encara no el seguíem (cap foto d'abans). */
export function rankAt(history: RankPoint[], t: Date): Rank | null | undefined {
  let found: RankPoint | undefined;
  for (const p of history) {
    if (p.at <= t && (found === undefined || p.at >= found.at)) found = p;
  }
  return found === undefined ? undefined : found.rank;
}

export interface PositionInput {
  id: string;
  gameName: string; // per desempatar igual que el rànquing principal
  current: Rank | null; // el rang d'ara
  history: RankPoint[]; // les fotos del rang
}

/** Posició de cadascú (1 = primer), amb el mateix ordre que rankLeaderboard. */
function positions(list: { id: string; gameName: string; rank: Rank | null }[]): Map<string, number> {
  const sorted = [...list].sort((a, b) => compareRanks(a.rank, b.rank) || a.gameName.localeCompare(b.gameName));
  return new Map(sorted.map((e, i) => [e.id, i + 1]));
}

/**
 * Quantes posicions ha pujat (positiu) o baixat (negatiu) cadascú des de `since`.
 * null si llavors encara no el seguíem (no hi ha amb què comparar).
 */
export function positionChanges(players: PositionInput[], since: Date): Map<string, number | null> {
  const now = positions(players.map((p) => ({ id: p.id, gameName: p.gameName, rank: p.current })));
  const then = positions(
    players
      .map((p) => ({ id: p.id, gameName: p.gameName, rank: rankAt(p.history, since) }))
      .filter((p): p is { id: string; gameName: string; rank: Rank | null } => p.rank !== undefined),
  );
  return new Map(
    players.map((p) => {
      const before = then.get(p.id);
      return [p.id, before === undefined ? null : before - now.get(p.id)!];
    }),
  );
}
