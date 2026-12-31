# Dimon-Tracker

Web privada per seguir una competició de SoloQ de League of Legends entre un grup d'amics durant el 2027. Guanya qui aconsegueixi el rang més alt.

Repositori: https://github.com/aimarzalayadomingo/Dimon-Tracker

**Estat (27/12/2026):** backend fet i provat amb dades reals (passos 1-4 i els càlculs del 6 i el 7): domini amb proves, client de Riot, SQLite i recol·lector. Pàgines fetes i amb estil: `/` (rànquing; cada jugador és un desplegable `<details>` amb les últimes 5 partides), `/tops` (12 estadístiques), `/tops/[stat]` (gràfic de barres) i `/graficas` (LP guanyats per període: balance i evolució; columna "Hoy" al rànquing). Tot es pot veure de **SoloQ o de Flex** amb la pestanya lateral dreta (`QueueSwitch`). Falten la contrasenya i Docker (8) i el README amb captures (9). Les seccions marcades com a PROPOSTA o PENDENT no estan decidides: confirma-les abans de construir-hi a sobre, i actualitza aquest fitxer quan es decideixin.

## Com treballar en aquest projecte

- Parla en català.
- L'autor estudia enginyeria informàtica (especialitat de software) i ja sap programar, però **no ha fet mai cap web**. Explica els conceptes web des de zero i defineix cada terme nou el primer cop que surti (framework, component, ruta, ORM, contenidor...). Van bé els exemples amb codi curt.
- L'objectiu també és aprendre i tenir el projecte com a experiència al GitHub. Abans d'escriure codi, digues què faràs i per què; després, explica com funciona.
- Avança en passos petits que es puguin provar. No generis tota la web de cop.
- Ja ha fet servir GitLab a la universitat i vol aprendre GitHub (una pull request és l'equivalent d'un merge request).
- **Una sola branca de treball, `dev`.** Tota la feina es fa a `dev`, i quan una cosa compila i li agrada es fusiona a `main` amb una pull request. No cal una branca per a cada funcionalitat. `main` és la versió que funciona.
- Pregunta abans d'afegir una tecnologia que no surti aquí.

## Què ha de fer la web

1. **Rànquing** de tots els amics alhora, ordenat per rang.
2. **Estadístiques** de cada jugador i qui lidera cadascuna:
   - partides jugades (qui n'ha jugat més i quantes)
   - winrate total
   - millor KDA
   - altres de semblants que es vagin afegint
3. **Detall en clicar un jugador:** les seves últimes 5 partides a l'estil d'OP.GG, en verd si ha guanyat i en vermell si ha perdut, amb campió, KDA, objectes, durada, etc.
4. **Enllaços al perfil d'OP.GG i de DeepLOL** de cada jugador.
5. **SoloQ i Flex:** rànquing, estadístiques i gràfiques de cada cua per separat, i una pestanya lateral per canviar-ne.
6. **Posicions pujades o baixades** en les últimes 24 h al rànquing.

## Condicions

- S'allotjarà al PC d'un conegut, que està sempre engegat. Hi ha uns **5 GB** de disc per a tot.
- Cal **desar el mínim de dades possible**.
- És per a un grup petit d'amics, no per al públic general.

## Tecnologies (DECIDIT)

| Peça | Tria | Per a què serveix |
| --- | --- | --- |
| Entorn | Node.js 26 (LTS) | Executa JavaScript fora del navegador: el servidor i el recol·lector |
| Llenguatge | TypeScript | És JavaScript, el llenguatge dels navegadors, però avisa dels errors de tipus abans d'executar |
| Pantalles | React 19 | Permet descriure una peça (la fila d'un jugador) un cop i reutilitzar-la |
| Web | Next.js 16 (App Router) | Projecte web mig muntat a sobre de React: pàgines, adreces i servidor |
| Estils | Tailwind CSS 4 | Colors, mides i disposició |
| Revisió de codi | ESLint | Avisa de males pràctiques (`npm run lint`) |
| Base de dades | SQLite, amb `node:sqlite` (inclòs a Node) | Un sol fitxer, sense servidor a part; és el que ocupa menys |
| Proves | `node:test` (inclòs a Node) | `npm test`; sense dependències noves |
| Desplegament | Docker Compose | Engega-ho tot igual en qualsevol ordinador (pas 8) |

S'ha descartat PostgreSQL perquè ocupa més i necessita un servidor a part. Comprova les versions estables actuals abans d'instal·lar res de nou.

`AGENTS.md` el genera i el manté Next.js (`next dev` el torna a crear). Es puja al repo tal com és.

Els scripts i el recol·lector s'executen amb Node directament, sense compilar (Node 26 esborra els tipus). Per això:
- els `import` relatius porten l'extensió `.ts` i no fan servir l'àlies `@/`;
- els tipus s'importen amb `import type` (`verbatimModuleSyntax`);
- res de sintaxi que Node no sap esborrar, com `enum` o propietats al constructor (`erasableSyntaxOnly`).

## Arquitectura (DECIDIT)

```text
API de Riot  <--  recol·lector  -->  base de dades  <--  web  <--  navegador
```

- El **recol·lector** és un programa a part que, cada 5 minuts, demana a Riot el que hi ha de nou i ho desa.
- La **web** només llegeix la base de dades. No truca mai a Riot quan algú obre una pàgina.
- Excepció: el botó **Actualizar** (`src/app/actions.ts`, una Server Action) executa una volta del recol·lector al servidor, amb un mínim de 60 s entre clics. La clau continua sense arribar al navegador.
- Així la web és ràpida, no es gasten peticions i la clau de Riot no arriba mai al navegador.

Estructura per capes. Noms de codi en anglès; comentaris en català; **textos de la web en castellà**. La web mostra el nom del compte de LoL (`gameName#tagLine`), no el sobrenom (`name`) de `players.json`.

```text
src/app/                     PRESENTACIÓ: pàgines (cada carpeta és una adreça; nom obligat per Next.js)
src/components/              PRESENTACIÓ: peces de pantalla reutilitzables
src/domain/                  DOMINI: tipus i càlculs purs (rang, KDA, winrate, rànquings, OP.GG)
src/persistence/             PERSISTÈNCIA: SQLite (taules, desar i llegir)
src/riot/                    INFRAESTRUCTURA: client de l'API de Riot i control de límits
src/collector/               el recol·lector: riot -> domain -> persistence
src/config.ts                variables del .env
scripts/                     eines per provar des del terminal (no formen part de l'aplicació)
tests/                       proves (domini i persistència)
config/players.example.json  format de la llista d'amics (la real, players.json, és ignorada)
data/                        fitxer de SQLite (ignorat per git)
.env.example                 noms de les variables, sense valors
```

Canvis a l'estructura de la base de dades: migració a `migrate()` de `src/persistence/db.ts`, amb `PRAGMA user_version` (ara 3: columna `queue_id`, 420 = Solo/Duo, 440 = Flex, a `rank_snapshots` i `matches`). Si cal una columna nova a `matches`, es pot esborrar la taula: el recol·lector torna a demanar les partides a Riot.

Regla: `src/domain/` no importa res de les altres carpetes. Per afegir una estadística nova al rànquing de tops, s'afegeix una entrada a `STATS` de `src/domain/leaderboards.ts` (i, si cal una dada nova de la partida, una columna a `matches`).

Cues: `src/domain/queues.ts`. La cua triada va a la galeta `cola` (`getQueue()` de `src/app/queue.ts`, que només es pot cridar dins de `<Suspense>`); el navegador posa `<html data-queue="flex">` i el CSS canvia `accent` a turquesa (`flex`) i mostra el nom de la cua (`QueueName`). Pàgines que llegeixen la base de dades: les dades es demanen amb `loadPlayerStats(queue)` de `src/app/data.ts` (fa `await connection()`, perquè `node:sqlite` és síncron i, si no, Next.js llegiria la BD només en compilar), i el component que les fa servir va dins de `<Suspense>` (obligatori amb Cache Components). Disseny propi, estil marcador esportiu (no copiar cap web existent): lletres Barlow / Barlow Condensed i Chakra Petch per als números (rangs, LP, partides; classe `font-stat`), tot amb `next/font`. Colors a `globals.css`: `accent` (el color principal), `ink`/`panel`/`line` (fons, targetes, vores), `win`/`loss` i `gold`/`silver`/`bronze` (només per al podi i les posicions 1-3). Tema lila (decidit per l'autor). El logo és un dimoni en SVG (`DemonMark.tsx`, `src/app/icon.svg`). Caixes arrodonides (decidit per l'autor). Píndola amb el color del tier a `src/components/RankBadge.tsx`. Evitar emojis i l'estètica genèrica. Les imatges de campions i objectes surten de Data Dragon (`src/app/ddragon.ts`, versió en cache 1 dia); les carrega el navegador directament, sense clau.

Ordres: `npm test`, `npm run typecheck`, `npm run lint`, `npm run rank -- "Nom#TAG"`, `npm run collect` (cada 5 min), `npm run collect:once`, `npm run standings`.

## API de Riot

Totes les dades surten de l'API oficial de Riot. **OP.GG no és cap font de dades**: només s'hi enllaça, amb el format `https://op.gg/lol/summoners/euw/Nom-TAG` (comprovat el 27/12/2026).

| Dada | Crida | Servidor |
| --- | --- | --- |
| PUUID (identificador fix) a partir de Nom#TAG | `/riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}` | `europe` |
| Rang, LP, victòries i derrotes | `/lol/league/v4/entries/by-puuid/{puuid}` | `euw1` |
| Llista de partides | `/lol/match/v5/matches/by-puuid/{puuid}/ids` | `europe` |
| Detall d'una partida | `/lol/match/v5/matches/{matchId}` | `europe` |

- Tots els jugadors són d'EUW (confirmat): plataforma `euw1`, regió `europe`.
- DeepLOL només s'enllaça (com OP.GG), amb el format `https://www.deeplol.gg/summoner/euw/Nom-TAG` (comprovat el 31/12/2026).
- Solo/Duo és `RANKED_SOLO_5x5` (cua 420) i Flex, `RANKED_FLEX_SR` (cua 440). Una sola crida a league-v4 dona totes dues.
- **L'historial de partides de Riot només guarda les últimes ~1.000 partides de cada jugador, de tots els modes** (comprovat el 28/12/2026: Pedro Sanchet 964, Donnald Pump 992). Qui juga molt no té les partides antigues de la temporada: per això les partides desades poden ser menys que victòries + derrotes.
- Imatges de campions i objectes: Data Dragon, de Riot.
- **Clau de desenvolupament:** serveix per començar i caduca cada 24 hores.
- **Clau personal:** és la que cal per a aquest projecte. **Aprovada el 27/12/2026** (no caduca; va al `.env`). Es demana registrant-lo a https://developer.riotgames.com. Límit: 20 peticions per segon i 100 cada 2 minuts, per regió.
- La clau personal no permet una web oberta a tothom. Cal protegir l'accés, per exemple amb una contrasenya compartida.
- Riot no permet apostes ni crear un MMR o ELO alternatiu. Ordenar pel rang oficial sí que es pot.

## Dades que cal desar

- **Jugadors:** nom, Riot ID, PUUID.
- **Rang:** tier, divisió, LP, victòries i derrotes, amb la data. Desa'n una fila nova només quan canviï.
- **Partides:** només el resum necessari (campió, KDA, objectes, resultat, durada, data), mai la resposta sencera de Riot.

Riot només dona el rang **actual**. L'evolució de l'LP que no es desi es perd, i per això el recol·lector és el primer que ha de funcionar.

## Càlculs

- **Ordre del rànquing:** tier, després divisió, després LP. De Master en amunt no hi ha divisions.
- **Partides jugades i winrate** surten de les victòries i derrotes de Riot (tota la temporada). **El KDA** surt de les partides desades des de `SEASON_START`.
- **Partides jugades:** victòries + derrotes.
- **Winrate:** victòries / (victòries + derrotes).
- **KDA:** (kills + assistències) / morts, sumant totes les partides. Amb 0 morts, divideix per 1.
- Descarta els remakes del KDA (`gameEndedInEarlySurrender`).
- **Partidas solo** (PROPOSTA, en prova): partides sense cap altre jugador del rànquing al mateix equip. No desem l'equip: dos jugadors de la mateixa partida eren al mateix equip si tenen el mateix resultat. Sense remakes. Necessita les partides de tothom (`computeAllPlayerStats`).
- **Posicions pujades o baixades** (`src/domain/positions.ts`): es reconstrueix el rànquing de fa 24 h amb les fotos del rang i es compara amb l'actual.
- **LP guanyats** (`src/domain/lpHistory.ts`): diferència entre la foto del rang d'abans de la data i l'última, amb el rang passat a una escala contínua (Iron IV 0 LP = 0, divisió = 100, tier = 400, Master = 2800 + LP) perquè els ascensos sumin bé. Només per restar, no per ordenar. Només compten les fotos des de `SEASON_START` (el reinici a Iron no són LP perduts). "Avui" comença a les 00:00 d'Espanya (`src/domain/time.ts`). Només hi ha historial des del 27/12/2026: Riot no en dona.
- Colors dels gràfics: `src/components/chartColors.ts`, un per jugador en l'ordre en què es van afegir (10 colors comprovats per a daltonisme; de l'11è en amunt, gris). Clicant un nom de la llegenda o una línia, es ressalta aquell jugador.

## Regles de la competició (PENDENT)

- [ ] Guanya el rang en la data final o el màxim assolit? Proposta: el de la data final, mostrant també el màxim.
- [ ] Quin dia s'acaba?
- [x] Quina cua compta? Per guanyar, Solo/Duo (cua 420). Flex (440) es mostra a part. Les partides comencen a comptar a `SEASON_START` (.env).
- [ ] Mínim de partides per optar a guanyar i per sortir al rànquing de KDA?

Context: el 2027 tothom comença a Iron IV després d'una partida de col·locació. La temporada arrenca el 6 de gener, segons la premsa.

## Ordre de construcció (PROPOSTA)

1. Projecte buit que s'engega, vinculat a GitHub, amb `.gitignore` i `.env.example`.
2. Script que, amb un Nom#TAG, escriu el rang al terminal.
3. Base de dades i llista d'amics.
4. Recol·lector: primer el rang, després les partides. **Idealment, abans del 6 de gener.**
5. Pàgina del rànquing, primer sense estils.
6. Estadístiques, amb proves dels càlculs.
7. Últimes 5 partides i enllaç a OP.GG.
8. Contrasenya, Docker i publicació al PC del conegut.
9. README amb captures i instruccions.

## Seguretat

- La clau de Riot i les contrasenyes van a `.env`, que ha de ser al `.gitignore` **abans del primer commit**.
- No escriguis mai cap clau al codi, a aquest fitxer ni als logs. Si se'n puja una per error, cal regenerar-la.
- Els Riot ID dels amics tampoc no han d'anar al repositori si és públic: posa'ls en un fitxer ignorat per git.
