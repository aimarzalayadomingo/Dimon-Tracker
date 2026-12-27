# Dimon Tracker

Web privada per seguir una competició de SoloQ de League of Legends entre amics durant el 2027. Guanya qui aconsegueixi el rang més alt.

> **Estat:** en construcció. Encara no hi ha codi.

## Què fa (previst)

- Rànquing de tots els jugadors, ordenat per rang oficial (tier, divisió i LP).
- Estadístiques i qui lidera cadascuna: partides jugades, winrate, KDA...
- Detall de cada jugador amb les seves últimes 5 partides.
- Enllaç al perfil d'OP.GG de cada jugador.

## Com funciona

```text
API de Riot  <--  recol·lector  -->  base de dades  <--  web  <--  navegador
```

Un recol·lector demana les dades a l'API oficial de Riot cada 5 minuts i les desa. La web només llegeix la base de dades.

## Tecnologies (previstes)

TypeScript · Next.js (React) · Tailwind CSS · SQLite · Docker Compose

## Posar-lo en marxa

Cal tenir [Node.js](https://nodejs.org) 26 o més nou.

```bash
npm install            # descarrega les dependències a node_modules/
cp .env.example .env   # i omple els valors
npm run dev            # engega la web a http://localhost:3000
```

Altres ordres: `npm run build` (compila la versió final) i `npm run lint` (revisa el codi).

---

Dimon Tracker no està avalat per Riot Games i no reflecteix les opinions de Riot Games ni de ningú que hi participi oficialment en la producció o la gestió de les seves propietats. Riot Games i totes les propietats associades són marques comercials o registrades de Riot Games, Inc.
