import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkogsSvenska — työelämäruotsia maa- ja metsätalouteen",
  description:
    "Harjoittele maa- ja metsätalouden ruotsinkielisiä sanoja ja lauseita käytännön oppimiskorteilla.",
};

const basePath = process.env.GITHUB_ACTIONS === "true" ? "/skogssvenska" : "";

function BrandMark() {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-800 text-white">
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 3 6 8h-4l5 7H5l5-7H6l6-8Z" />
        <path d="M12 18v3" />
      </svg>
    </span>
  );
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fi">
      <body>
        <header className="relative z-10 border-b border-forest-100/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
            <a href={`${basePath}/`} className="flex items-center gap-3" aria-label="SkogsSvenska etusivu">
              <BrandMark />
              <span className="font-display text-xl font-semibold tracking-tight text-forest-950">
                Skogs<span className="text-forest-600">Svenska</span>
              </span>
            </a>
            <nav className="flex items-center gap-2 sm:gap-3" aria-label="Päänavigaatio">
              <a
                href="#oppimispolku"
                className="hidden rounded-full px-3 py-2.5 text-sm font-semibold text-forest-800 transition hover:bg-forest-50 sm:inline-flex sm:px-4"
              >
                Oppimispolku
              </a>
              <a
                href="#testi"
                className="rounded-full px-3 py-2.5 text-sm font-semibold text-forest-800 transition hover:bg-forest-50 sm:px-4"
              >
                Sanastesti
              </a>
              <a
                href="#oppimispolku"
                className="rounded-full bg-forest-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 sm:px-5"
              >
                <span className="sm:hidden">Opiskele</span>
                <span className="hidden sm:inline">Aloita opiskelu</span>
              </a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t border-forest-100 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="font-semibold text-forest-900">SkogsSvenska</p>
            <p>Käytännön työelämäruotsia maa- ja metsätalouteen.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
