# Dimon-Tracker

Web privada per seguir una competició de SoloQ de League of Legends entre un grup d'amics durant el 2027. Guanya qui aconsegueixi el rang més alt.

Repositori: https://github.com/aimarzalayadomingo/Dimon-Tracker

**Estat (27/12/2026):** projecte Next.js buit creat i funcionant (pas 1 de l'ordre de construcció). Les seccions marcades com a PROPOSTA o PENDENT no estan decidides: confirma-les abans de construir-hi a sobre, i actualitza aquest fitxer quan es decideixin.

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
4. **Enllaç al perfil d'OP.GG** de cada jugador.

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
| Base de dades | SQLite | Un sol fitxer, sense servidor a part; és el que ocupa menys |
| Desplegament | Docker Compose | Engega-ho tot igual en qualsevol ordinador (pas 8) |

S'ha descartat PostgreSQL perquè ocupa més i necessita un servidor a part. Comprova les versions estables actuals abans d'instal·lar res de nou.

`AGENTS.md` el genera i el manté Next.js (`next dev` el torna a crear). Es puja al repo tal com és.

## Arquitectura (PROPOSTA)

```text
API de Riot  <--  recol·lector  -->  base de dades  <--  web  <--  navegador
```

- El **recol·lector** és un programa a part que, cada 5 minuts, demana a Riot el que hi ha de nou i ho desa.
- La **web** només llegeix la base de dades. No truca mai a Riot quan algú obre una pàgina.
- Així la web és ràpida, no es gasten peticions i la clau de Riot no arriba mai al navegador.

Estructura de carpetes (les carpetes es creen quan hi entra el primer fitxer):

```text
src/app/                     pàgines (cada carpeta és una adreça)
src/components/              peces de pantalla reutilitzables
src/lib/                     càlculs purs: ordre de rangs, winrate, KDA
src/db/                      taules i accés a SQLite
src/riot/                    client de l'API de Riot i control de límits
src/worker/                  recol·lector
tests/                       proves dels càlculs
config/players.example.json  format de la llista d'amics (la real, players.json, és ignorada)
data/                        fitxer de SQLite (ignorat per git)
.env.example                 noms de les variables, sense valors
```

## API de Riot

Totes les dades surten de l'API oficial de Riot. **OP.GG no és cap font de dades**: només s'hi enllaça. Comprova el format actual de l'adreça obrint un perfil real.

| Dada | Crida | Servidor |
| --- | --- | --- |
| PUUID (identificador fix) a partir de Nom#TAG | `/riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}` | `europe` |
| Rang, LP, victòries i derrotes | `/lol/league/v4/entries/by-puuid/{puuid}` | `euw1` |
| Llista de partides | `/lol/match/v5/matches/by-puuid/{puuid}/ids` | `europe` |
| Detall d'una partida | `/lol/match/v5/matches/{matchId}` | `europe` |

- `euw1` suposa que tothom juga a EUW: PENDENT de confirmar.
- La cua Solo/Duo és `RANKED_SOLO_5x5`.
- Imatges de campions i objectes: Data Dragon, de Riot.
- **Clau de desenvolupament:** serveix per començar i caduca cada 24 hores.
- **Clau personal:** és la que cal per a aquest projecte. Es demana registrant-lo a https://developer.riotgames.com. Límit: 20 peticions per segon i 100 cada 2 minuts, per regió.
- La clau personal no permet una web oberta a tothom. Cal protegir l'accés, per exemple amb una contrasenya compartida.
- Riot no permet apostes ni crear un MMR o ELO alternatiu. Ordenar pel rang oficial sí que es pot.

## Dades que cal desar

- **Jugadors:** nom, Riot ID, PUUID.
- **Rang:** tier, divisió, LP, victòries i derrotes, amb la data. Desa'n una fila nova només quan canviï.
- **Partides:** només el resum necessari (campió, KDA, objectes, resultat, durada, data), mai la resposta sencera de Riot.

Riot només dona el rang **actual**. L'evolució de l'LP que no es desi es perd, i per això el recol·lector és el primer que ha de funcionar.

## Càlculs

- **Ordre del rànquing:** tier, després divisió, després LP. De Master en amunt no hi ha divisions.
- **Partides jugades:** victòries + derrotes.
- **Winrate:** victòries / (victòries + derrotes).
- **KDA:** (kills + assistències) / morts, sumant totes les partides. Amb 0 morts, divideix per 1.
- Descarta els remakes del KDA (`gameEndedInEarlySurrender`).

## Regles de la competició (PENDENT)

- [ ] Guanya el rang en la data final o el màxim assolit? Proposta: el de la data final, mostrant també el màxim.
- [ ] Quin dia s'acaba?
- [ ] Quina cua compta? Proposta: només Solo/Duo.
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
