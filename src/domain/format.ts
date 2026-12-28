// Petites funcions per mostrar dades com a text. Les fan servir els scripts i la web.

/** 1865 -> "31:05" */
export function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${String(sec).padStart(2, "0")}`;
}

/** "8/2/10" */
export function formatKdaLine(kills: number, deaths: number, assists: number): string {
  return `${kills}/${deaths}/${assists}`;
}
