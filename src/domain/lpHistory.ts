// LP guanyats i perduts al llarg del temps, a partir de les "fotos" del rang que desa el recol·lector.
//
// El recol·lector desa una foto (snapshot) cada cop que el rang canvia. Per saber el rang que tenia
// algú en un moment donat, agafem l'última foto d'abans d'aquell moment.

import { DIVISIONS, isApexTier, TIERS, type Rank } from "./rank.ts";

/** Una foto del rang. `rank` null = sense rang. */
export interface RankPoint {
  rank: Rank | null;
  wins: number;
  losses: number;
  at: Date;
}

/**
 * Passa un rang a una escala contínua, perquè es puguin restar dos rangs:
 *   Iron IV 0 LP = 0, cada divisió suma 100 i cada tier 400 (4 divisions).
 *   De Master en amunt no hi ha divisions: Master 0 LP = 2800, i a partir d'aquí només compten els LP
 *   (Grandmaster i Challenger són Masters amb més LP).
 * Exemple: Gold I 90 LP = 1590 i Platinum IV 10 LP = 1610, o sigui, +20 LP en ascendir.
 * Només serveix per calcular diferències: el rànquing s'ordena pel rang oficial.
 */
export function ladderPoints(rank: Rank): number {
  if (isApexTier(rank.tier)) return TIERS.indexOf("MASTER") * 400 + rank.lp;
  const division = rank.division === null ? 0 : DIVISIONS.indexOf(rank.division);
  return TIERS.indexOf(rank.tier) * 400 + division * 100 + rank.lp;
}

interface LadderPoint {
  at: Date;
  value: number;
  games: { wins: number; losses: number };
}

/** Només les fotos amb rang, ja convertides a l'escala. Ordenades de la més antiga a la més nova. */
function ladder(history: RankPoint[]): LadderPoint[] {
  return history
    .filter((p): p is RankPoint & { rank: Rank } => p.rank !== null)
    .map((p) => ({ at: p.at, value: ladderPoints(p.rank), games: { wins: p.wins, losses: p.losses } }))
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/**
 * El punt de partida d'un període: l'última foto d'abans de `since`.
 * Si a `since` encara no el seguíem, la primera foto que tenim.
 */
function startPoint(points: LadderPoint[], since: Date): LadderPoint | undefined {
  const before = points.filter((p) => p.at <= since);
  return before.at(-1) ?? points[0];
}

export interface PeriodSummary {
  lp: number; // LP guanyats (positiu) o perduts (negatiu)
  wins: number;
  losses: number;
}

/** LP, victòries i derrotes des de `since` fins a l'última foto. null si no tenim cap rang. */
export function periodSummary(history: RankPoint[], since: Date): PeriodSummary | null {
  const points = ladder(history);
  const start = startPoint(points, since);
  const end = points.at(-1);
  if (!start || !end) return null;
  return {
    lp: end.value - start.value,
    wins: end.games.wins - start.games.wins,
    losses: end.games.losses - start.games.losses,
  };
}

/** Un punt del gràfic: en l'instant `at` (mil·lisegons), portava `change` LP guanyats des de l'inici. */
export interface LpPoint {
  at: number;
  change: number;
}

/**
 * Els punts del gràfic d'evolució, de `since` a `now`.
 * Comença a 0 (a `since`, o a la primera foto si és posterior), afegeix un punt per cada canvi
 * i acaba a `now` amb l'últim valor, perquè la línia arribi fins avui.
 */
export function lpSeries(history: RankPoint[], since: Date, now: Date): LpPoint[] {
  const points = ladder(history);
  const start = startPoint(points, since);
  if (!start) return [];
  const startAt = Math.max(since.getTime(), start.at.getTime());
  const series: LpPoint[] = [{ at: startAt, change: 0 }];
  for (const p of points) {
    if (p.at.getTime() > startAt) series.push({ at: p.at.getTime(), change: p.value - start.value });
  }
  const last = series.at(-1)!;
  if (now.getTime() > last.at) series.push({ at: now.getTime(), change: last.change });
  return series;
}

/** Els períodes que es poden triar a la pàgina de gràfiques. "season" = des de SEASON_START. */
export const LP_PERIODS = [
  { key: "1s", label: "1 semana", days: 7 },
  { key: "2s", label: "2 semanas", days: 14 },
  { key: "1m", label: "1 mes", days: 30 },
  { key: "2m", label: "2 meses", days: 60 },
  { key: "temporada", label: "Temporada", days: null },
] as const;

export type LpPeriodKey = (typeof LP_PERIODS)[number]["key"];
export const DEFAULT_LP_PERIOD: LpPeriodKey = "1s";

export function isLpPeriodKey(value: unknown): value is LpPeriodKey {
  return LP_PERIODS.some((p) => p.key === value);
}

/**
 * Quan comença el període. Mai abans de l'inici de la temporada: en començar-ne una de nova
 * tothom torna a Iron, i aquella baixada no són LP perduts.
 */
export function periodStart(key: LpPeriodKey, now: Date, seasonStart: Date): Date {
  const days = LP_PERIODS.find((p) => p.key === key)?.days ?? null;
  if (days === null) return seasonStart;
  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return start > seasonStart ? start : seasonStart;
}

/** "+23", "−12" o "0" (amb el signe menys tipogràfic). */
export function formatLpChange(lp: number): string {
  if (lp > 0) return `+${lp}`;
  if (lp < 0) return `−${Math.abs(lp)}`;
  return "0";
}
