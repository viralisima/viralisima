import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cookies from "@/components/Cookies";
import JsonLd, { ORGANIZACION, SITE } from "@/components/JsonLd";

import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.viralisima.com"),
  title: {
    default: "Viralísima: juegos gratis en español",
    template: "%s | Viralísima",
  },
  description:
    "Juegos, tests y pasatiempos gratis en español: palabra del día, sudoku, solitario, ajedrez y juegos con IA. Sin registro.",
  openGraph: {
    siteName: "Viralísima",
    locale: "es_ES",
    type: "website",
    // Imagen por defecto al compartir: sin ella WhatsApp y Facebook enseñan el enlace pelado (2026-10-15)
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Viralísima" }],
  },
  twitter: { card: "summary_large_image" },
  // Foto grande en Discover y en los resultados de Google
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
  verification: {
    google: "fHIn0dZ8fDrZNNW34_CxtqNLLweR5HFfLuQLH4EtQvE",
  },
  // AdSense reconoce el sitio por esta etiqueta: su script ya sólo se carga con permiso
  other: { "google-adsense-account": "ca-pub-2858145565650267" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              ORGANIZACION,
              {
                "@type": "WebSite",
                "@id": `${SITE}/#web`,
                name: "Viralísima",
                url: SITE,
                inLanguage: "es",
                publisher: { "@id": ORGANIZACION["@id"] },
              },
            ],
          }}
        />
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        <Analytics />
        <SpeedInsights />
        <Cookies />
      </body>
    </html>
  );
}
