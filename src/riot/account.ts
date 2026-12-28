import type { RiotId } from "../domain/riotId.ts";
import { riotGet } from "./client.ts";
import type { AccountDto } from "./dto.ts";

/** Busca un compte pel Riot ID. Retorna el PUUID i el nom amb les majúscules correctes. */
export function getAccountByRiotId(id: RiotId): Promise<AccountDto> {
  // encodeURIComponent: "Donnald Pump" -> "Donnald%20Pump" (l'espai no pot anar a l'adreça)
  const name = encodeURIComponent(id.gameName);
  const tag = encodeURIComponent(id.tagLine);
  return riotGet<AccountDto>("europe", `/riot/account/v1/accounts/by-riot-id/${name}/${tag}`);
}
