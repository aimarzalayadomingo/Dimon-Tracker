// Les cues classificatòries que seguim: Solo/Duo i Flex.
// Cada cua té el seu rang, les seves partides i les seves estadístiques, separades.

export const QUEUES = {
  soloq: {
    label: "SoloQ",
    longLabel: "Solo/Duo",
    leagueType: "RANKED_SOLO_5x5", // nom de la cua a l'API de rangs (league-v4)
    queueId: 420, // número de la cua a l'API de partides (match-v5) i a la base de dades
  },
  flex: {
    label: "Flex",
    longLabel: "Flex 5v5",
    leagueType: "RANKED_FLEX_SR",
    queueId: 440,
  },
} as const;

export type Queue = keyof typeof QUEUES; // "soloq" | "flex"
export const QUEUE_KEYS = Object.keys(QUEUES) as Queue[];
export const DEFAULT_QUEUE: Queue = "soloq";

export function isQueue(value: unknown): value is Queue {
  return typeof value === "string" && value in QUEUES;
}

/** La cua d'una partida a partir del número de Riot. null si no és cap de les que seguim. */
export function queueFromId(queueId: number): Queue | null {
  return QUEUE_KEYS.find((q) => QUEUES[q].queueId === queueId) ?? null;
}

/** L'altra cua: per al botó que canvia entre SoloQ i Flex. */
export function otherQueue(queue: Queue): Queue {
  return queue === "soloq" ? "flex" : "soloq";
}
