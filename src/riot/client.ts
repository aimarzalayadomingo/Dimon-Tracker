// Client genèric de l'API de Riot: fa la petició HTTP amb la clau, respecta els
// límits de peticions i converteix els errors en missatges entenedors.

/**
 * Servidor al qual s'envia la petició:
 *  - "europe": regió (comptes i partides)
 *  - "euw1":   plataforma, el servidor on juguem (rang)
 */
export type Routing = "europe" | "euw1";

export class RiotApiError extends Error {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`${describeStatus(status)} (HTTP ${status} a ${path})`);
    this.name = "RiotApiError";
    this.status = status;
  }
}

function describeStatus(status: number): string {
  if (status === 400) return "Petició mal formada";
  if (status === 401 || status === 403) return "La clau de Riot no és vàlida o ha caducat";
  if (status === 404) return "No s'ha trobat";
  if (status === 429) return "Massa peticions";
  if (status >= 500) return "Error als servidors de Riot";
  return "Error de l'API de Riot";
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Limitador de "finestra lliscant": recorda quan s'ha fet cada petició i, si en
 * l'últim segon (o els últims 2 minuts) ja se n'han fet massa, s'espera.
 * És una classe perquè ha de recordar un estat: les hores de les peticions fetes.
 */
class RateLimiter {
  private readonly windows: { limit: number; ms: number; times: number[] }[];

  constructor(limits: { limit: number; ms: number }[]) {
    this.windows = limits.map((l) => ({ ...l, times: [] }));
  }

  async acquire(): Promise<void> {
    for (;;) {
      const now = Date.now();
      let wait = 0;
      for (const w of this.windows) {
        w.times = w.times.filter((t) => now - t < w.ms);
        if (w.times.length >= w.limit) wait = Math.max(wait, w.times[0] + w.ms - now);
      }
      if (wait === 0) {
        for (const w of this.windows) w.times.push(now);
        return;
      }
      await sleep(wait + 20);
    }
  }
}

// Límits de la clau personal: 20 peticions per segon i 100 cada 2 minuts, per servidor.
const limiters: Record<Routing, RateLimiter> = {
  europe: new RateLimiter([{ limit: 20, ms: 1_000 }, { limit: 100, ms: 120_000 }]),
  euw1: new RateLimiter([{ limit: 20, ms: 1_000 }, { limit: 100, ms: 120_000 }]),
};

const MAX_ATTEMPTS = 3;

/**
 * Fa una petició GET a l'API de Riot i retorna el JSON de la resposta.
 * `T` és un tipus genèric: qui crida diu quina forma tindrà la resposta.
 *
 *   const account = await riotGet<AccountDto>("europe", "/riot/account/v1/...");
 */
export async function riotGet<T>(
  routing: Routing,
  path: string,
  query: Record<string, string | number> = {},
): Promise<T> {
  const apiKey = process.env.RIOT_API_KEY;
  if (!apiKey) throw new Error("Falta RIOT_API_KEY al fitxer .env");

  const url = new URL(path, `https://${routing}.api.riotgames.com`);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));

  for (let attempt = 1; ; attempt++) {
    await limiters[routing].acquire();
    // La clau viatja a la capçalera X-Riot-Token. No l'escrivim mai als logs.
    const res = await fetch(url, { headers: { "X-Riot-Token": apiKey } });
    if (res.ok) return (await res.json()) as T;

    // 429 (massa peticions) i errors 5xx de Riot: esperem i ho tornem a provar.
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < MAX_ATTEMPTS) {
      const retryAfter = Number(res.headers.get("Retry-After"));
      await sleep((retryAfter > 0 ? retryAfter : attempt * 2) * 1000);
      continue;
    }
    throw new RiotApiError(res.status, url.pathname);
  }
}
