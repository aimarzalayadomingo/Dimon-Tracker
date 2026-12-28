// Petites funcions per mostrar dades com a text. Les fan servir els scripts i la web.

/** 1865 -> "31:05" */
export function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${String(sec).padStart(2, "0")}`;
}

/**
 * "24/12/2026, 13:36". Sempre en hora d'Espanya: l'ordinador on s'executi
 * (o un contenidor Docker, que per defecte va en UTC) podria tenir una altra zona horària.
 */
export function formatDateTime(date: Date): string {
  return date.toLocaleString("es-ES", {
    timeZone: "Europe/Madrid",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "8/2/10" */
export function formatKdaLine(kills: number, deaths: number, assists: number): string {
  return `${kills}/${deaths}/${assists}`;
}
