import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Chakra_Petch } from "next/font/google";
import Link from "next/link";
import { DemonMark } from "@/components/DemonMark.tsx";
import { QUEUE_SCRIPT } from "@/components/queueCookie.ts";
import { QueueName } from "@/components/QueueName.tsx";
import { QueueSwitch } from "@/components/QueueSwitch.tsx";
import { RefreshButton } from "@/components/RefreshButton.tsx";
import "./globals.css";

// next/font descarrega les lletres de Google Fonts EN COMPILAR la web i les serveix
// des del nostre servidor: el navegador del visitant no fa cap petició a Google.
// `variable` crea una variable CSS que fem servir a globals.css (--font-barlow...).
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-condensed",
});

// Per als números: rangs, LP i l'interior de les partides.
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-chakra" });

export const metadata: Metadata = {
  title: "Dimon Tracker",
  description: "Competición de SoloQ y Flex entre amigos, 2027",
};

// El layout és el marc comú de totes les pàgines: el que hi ha aquí surt a totes,
// i el contingut de cada pàgina s'insereix on diu {children}.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script de sota pot posar data-queue abans que React arrenqui,
    // i així React no avisa que l'HTML del servidor i el del navegador no coincideixen.
    <html lang="es" suppressHydrationWarning className={`${barlow.variable} ${condensed.variable} ${chakra.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: QUEUE_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <header>
          <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 pt-8 pb-5">
            <Link href="/" className="group flex items-center gap-3 leading-none">
              <DemonMark className="size-16 shrink-0 text-accent transition group-hover:-rotate-6 group-hover:scale-105" />
              <span>
                <span className="font-display text-5xl font-extrabold italic tracking-tight text-zinc-100 uppercase">
                  Dimon
                </span>
                <span className="text-outline ml-2 font-display text-5xl font-extrabold italic tracking-tight uppercase group-hover:[-webkit-text-stroke-color:var(--color-accent)]">
                  Tracker
                </span>
                <span className="mt-1 block text-xs font-semibold tracking-[0.3em] text-accent uppercase">
                  <QueueName /> · Temporada 2027
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              {/* <Link> és com un enllaç <a>, però canvia de pàgina sense recarregar-la sencera */}
              <nav className="flex font-display text-lg font-bold tracking-wide uppercase">
                <NavLink href="/">Ranking</NavLink>
                <NavLink href="/tops">Tops</NavLink>
                <NavLink href="/graficas">Gráficas</NavLink>
              </nav>
              <RefreshButton />
            </div>
          </div>
          <div className="stripes h-1.5 opacity-80" />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>

        {/* La pestanya del lateral per canviar entre SoloQ i Flex */}
        <QueueSwitch />

        <footer className="border-t border-line px-4 py-6 text-center text-xs text-zinc-600">
          Dimon Tracker no está respaldado por Riot Games y no refleja las opiniones de Riot Games ni de
          nadie que participe oficialmente en la producción o gestión de sus propiedades. Riot Games y todas
          las propiedades asociadas son marcas comerciales o registradas de Riot Games, Inc.
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: "/" | "/tops" | "/graficas"; children: React.ReactNode }) {
  return (
    <Link href={href} className="px-3 py-1 text-zinc-400 transition hover:text-accent">
      {children}
    </Link>
  );
}
