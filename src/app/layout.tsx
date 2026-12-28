import type { Metadata } from "next";
import Link from "next/link";
import { RefreshButton } from "@/components/RefreshButton.tsx";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dimon Tracker",
  description: "Competición de SoloQ entre amigos, 2027",
};

// El layout és el marc comú de totes les pàgines: el que hi ha aquí surt a totes,
// i el contingut de cada pàgina s'insereix on diu {children}.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-zinc-800 bg-zinc-900/70">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-black tracking-[0.2em] text-gold">
              DIMON <span className="text-gold-light">TRACKER</span>
            </Link>
            {/* <Link> és com un enllaç <a>, però canvia de pàgina sense recarregar-la sencera */}
            <div className="flex items-center gap-4">
              <nav className="flex gap-1 text-sm font-medium">
                <NavLink href="/">Ranking</NavLink>
                <NavLink href="/tops">Tops</NavLink>
              </nav>
              <RefreshButton />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>

        <footer className="border-t border-zinc-800 px-4 py-6 text-center text-xs text-zinc-500">
          Dimon Tracker no está respaldado por Riot Games y no refleja las opiniones de Riot Games ni de
          nadie que participe oficialmente en la producción o gestión de sus propiedades. Riot Games y todas
          las propiedades asociadas son marcas comerciales o registradas de Riot Games, Inc.
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: "/" | "/tops"; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded-md px-3 py-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-gold">
      {children}
    </Link>
  );
}
