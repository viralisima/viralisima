import type { Metadata } from "next";
import type { Pagina } from "@/data/juegos-nuevos";
import { AMIGOS, ARCADE, CLASICOS, IA } from "@/data/catalogo";
import JsonLd, { SITE } from "./JsonLd";
import Rejilla from "./Rejilla";
import TextoSeo from "./TextoSeo";

export const meta = (p: Pagina): Metadata => ({
  title: { absolute: p.title }, description: p.desc,
  alternates: { canonical: `${SITE}${p.ruta}` },
  openGraph: { title: p.title, description: p.desc, url: `${SITE}${p.ruta}`, siteName: "Viralísima", images: [{ url: `/api/og?titulo=${encodeURIComponent(p.h1)}`, width: 1200, height: 630 }] },
});

export default function PaginaJuego({ p, children }: { p: Pagina; children: React.ReactNode }) {
  const grupo = AMIGOS.some((f) => f.href === p.ruta) ? AMIGOS : IA.some((f) => f.href === p.ruta) ? IA : ARCADE.some((f) => f.href === p.ruta) ? ARCADE : CLASICOS;
  const otros = [...grupo, ...CLASICOS, ...IA].filter((f, i, l) => f.href !== p.ruta && l.indexOf(f) === i).slice(0, 4);
  return (
    <main className="px-3 sm:px-4">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: p.h1, url: `${SITE}${p.ruta}`, description: p.desc, applicationCategory: "GameApplication", operatingSystem: "Cualquiera con navegador", inLanguage: "es", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }} />
      <div className="mx-auto max-w-4xl pb-5 pt-6 text-center">
        <h1 className="titulo text-3xl sm:text-5xl">{p.h1}</h1>
        <p className="no-imprimir mt-2 text-lg">{p.entradilla}</p>
      </div>
      <div className="mx-auto max-w-5xl">{children}</div>
      <TextoSeo texto={{ titulo: p.h1, intro: p.intro, faq: p.faq }} />
      <section className="no-imprimir mx-auto max-w-5xl pt-4"><h2 className="titulo mb-4 text-2xl">Sigue jugando</h2><Rejilla fichas={otros} /></section>
    </main>
  );
}
