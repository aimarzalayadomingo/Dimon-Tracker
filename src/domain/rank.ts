// Rangs de LoL: com s'ordenen i com s'escriuen.

// De més baix a més alt. La posició a la llista és el que fem servir per comparar.
export const TIERS = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "EMERALD",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
] as const;

// `typeof TIERS[number]` vol dir "qualsevol dels valors de la llista":
// "IRON" | "BRONZE" | ... TypeScript es queixarà si escrivim "GOLDD".
export type Tier = (typeof TIERS)[number];

// De més baixa a més alta (IV és la més baixa).
export const DIVISIONS = ["IV", "III", "II", "I"] as const;
export type Division = (typeof DIVISIONS)[number];

export interface Rank {
  tier: Tier;
  division: Division | null; // null de Master en amunt: no hi ha divisions
  lp: number;
}

// Rang + victòries i derrotes de la temporada, tal com ho dona Riot.
export interface RankedStanding extends Rank {
  wins: number;
  losses: number;
}

const APEX_TIERS: readonly Tier[] = ["MASTER", "GRANDMASTER", "CHALLENGER"];

export function isApexTier(tier: Tier): boolean {
  return APEX_TIERS.includes(tier);
}

export function isTier(value: string): value is Tier {
  return (TIERS as readonly string[]).includes(value);
}

export function isDivision(value: string): value is Division {
  return (DIVISIONS as readonly string[]).includes(value);
}

/**
 * Funció de comparació per a `array.sort()`.
 * Retorna un número negatiu si `a` va abans que `b` (és a dir, si `a` és MÉS ALT),
 * positiu si va després i 0 si són iguals. Els jugadors sense rang (null) van al final.
 *
 *   jugadors.sort((x, y) => compareRanks(x.rank, y.rank))  // del més alt al més baix
 */
export function compareRanks(a: Rank | null, b: Rank | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  const byTier = TIERS.indexOf(b.tier) - TIERS.indexOf(a.tier);
  if (byTier !== 0) return byTier;

  const divA = a.division === null ? 0 : DIVISIONS.indexOf(a.division);
  const divB = b.division === null ? 0 : DIVISIONS.indexOf(b.division);
  const byDivision = divB - divA;
  if (byDivision !== 0) return byDivision;

  return b.lp - a.lp;
}

/** "GOLD" -> "Gold" */
export function formatTier(tier: Tier): string {
  return tier.charAt(0) + tier.slice(1).toLowerCase();
}

/** "Gold II · 47 LP", "Master · 120 LP" o "Sense rang". */
export function formatRank(rank: Rank | null): string {
  if (rank === null) return "Sense rang";
  const division = rank.division === null ? "" : ` ${rank.division}`;
  return `${formatTier(rank.tier)}${division} · ${rank.lp} LP`;
}
