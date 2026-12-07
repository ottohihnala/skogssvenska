import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkogsSvenska — ruotsin sanastoharjoittelu",
  description: "Opiskele ruotsin sanoja 25 sanan pakkoina ja etene sanastotestien avulla.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fi">
      <body>
        {children}
      </body>
    </html>
  );
}
