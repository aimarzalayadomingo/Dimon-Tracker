// Un color per jugador als gràfics, en aquest ordre fix (el jugador 1 sempre el primer, etc.).
// Són 8 colors triats perquè es distingeixin entre ells, també amb daltonisme, i sobre el fons fosc.
// L'ordre importa: els colors del costat són els que més es diferencien. No els reordenis a ull.
export const SERIES_COLORS = [
  "#338ced", // blau
  "#e76624", // taronja
  "#00a888", // aqua
  "#d28e05", // groc
  "#e24d8b", // magenta
  "#0aac23", // verd
  "#9887ef", // violeta
  "#eb6263", // vermell
];

/** El color del jugador número `index`. Del 9è en endavant, gris: no hi ha més colors distingibles. */
export function seriesColor(index: number): string {
  return SERIES_COLORS[index] ?? "#8a8494";
}
