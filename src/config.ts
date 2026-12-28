// Configuració que es llegeix del fitxer .env.

/** Inici de la competició: les partides d'abans no compten. Per defecte, el 6/1/2027. */
export function getSeasonStart(): Date {
  const raw = process.env.SEASON_START ?? "2027-01-06";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) throw new Error(`SEASON_START no és una data vàlida: "${raw}"`);
  return date;
}

export function getDatabasePath(): string {
  return process.env.DATABASE_PATH ?? "./data/dimon.db";
}
