// Dates en una zona horària concreta (la d'Espanya), sense llibreries.
//
// Un `Date` de JavaScript és un instant (mil·lisegons des de 1970 en UTC), sense zona.
// "Avui a les 00:00 a Madrid" és un instant diferent a l'hivern (23:00 UTC del dia abans)
// que a l'estiu (22:00 UTC). Intl.DateTimeFormat, que ve amb Node i els navegadors, ens diu
// quina hora marca el rellotge de Madrid en un instant qualsevol, i amb això ho calculem.

export const TIME_ZONE = "Europe/Madrid";

/** Data i hora que marca el rellotge de `timeZone` a l'instant `at`. */
function wallClock(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

/** Quants mil·lisegons va avançat el rellotge de `timeZone` respecte a UTC a l'instant `at`. */
function offsetMs(at: Date, timeZone: string): number {
  const c = wallClock(at, timeZone);
  const asIfUtc = Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute, c.second);
  return asIfUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** L'instant en què ha començat el dia d'avui (00:00) a `timeZone`. */
export function startOfDay(now: Date, timeZone: string = TIME_ZONE): Date {
  const { year, month, day } = wallClock(now, timeZone);
  const midnightAsIfUtc = Date.UTC(year, month - 1, day);
  // Primer amb el desfasament d'ara, i després amb el de la mitjanit (per si hi ha canvi d'hora pel mig).
  const guess = midnightAsIfUtc - offsetMs(now, timeZone);
  return new Date(midnightAsIfUtc - offsetMs(new Date(guess), timeZone));
}
