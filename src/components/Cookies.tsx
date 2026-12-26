"use client";
// Aviso de cookies: Google Analytics y AdSense no se cargan hasta que la persona acepta.
import Link from "next/link";
import { useEffect, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { useMontado } from "@/juegos/ui";

type Permiso = { analitica: boolean; anuncios: boolean; fecha: number };
const CLAVE = "vl_cookies", ANIO = 365 * 864e5, GA = "G-L7MY2DFZLE", ADS = "ca-pub-2858145565650267";
const leerPermiso = () => { const p = leer<Permiso | null>(CLAVE, null); return p && Date.now() - p.fecha < ANIO ? p : null; };

function script(id: string, src: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script"); s.id = id; s.src = src; s.async = true; if (id === "ads-js") s.crossOrigin = "anonymous"; document.head.appendChild(s);
}
function cargar(p: Permiso) {
  if (p.analitica && !document.getElementById("ga-js")) {
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
    const a = p.anuncios ? "granted" : "denied";
    w.gtag("consent", "default", { analytics_storage: "granted", ad_storage: a, ad_user_data: a, ad_personalization: a });
    w.gtag("js", new Date()); w.gtag("config", GA, { anonymize_ip: true });
    script("ga-js", `https://www.googletagmanager.com/gtag/js?id=${GA}`);
  }
  if (p.anuncios) script("ads-js", `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}`);
}
function borrarCookies() {
  const raiz = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) { const n = c.split("=")[0].trim(); if (/^(_ga|_gid|_gat|__gads|__gpi|__eoi|_gcl)/.test(n)) for (const d of ["", `; domain=${location.hostname}`, `; domain=.${raiz}`]) document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`; }
}
function Aviso() {
  const [p, setP] = useState<Permiso | null>(leerPermiso);
  const [abierto, setAbierto] = useState(p === null), [detalle, setDetalle] = useState(false);
  const [an, setAn] = useState(p?.analitica ?? false), [ad, setAd] = useState(p?.anuncios ?? false);
  useEffect(() => { if (p) cargar(p); }, [p]);
  useEffect(() => { const f = () => { setAbierto(true); setDetalle(true); }; addEventListener("vl-cookies", f); return () => removeEventListener("vl-cookies", f); }, []);
  const decidir = (analitica: boolean, anuncios: boolean) => {
    const n = { analitica, anuncios, fecha: Date.now() }, retira = p && ((p.analitica && !analitica) || (p.anuncios && !anuncios));
    guardar(CLAVE, n); setAn(analitica); setAd(anuncios); setAbierto(false); setDetalle(false);
    if (retira) { borrarCookies(); location.reload(); return; } // lo ya cargado sólo se descarga al recargar
    setP(n);
  };
  if (!abierto) return null;
  return (
    <section aria-label="Cookies" className="no-imprimir fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-tinta bg-white px-4 py-3">
      <div className="mx-auto max-w-5xl md:flex md:items-center md:gap-6">
        <div className="flex-1">
          <p className="text-sm leading-snug sm:text-base">Con tu permiso usamos cookies de Google para contar visitas y para mostrar anuncios. Los juegos funcionan igual si dices que no. <Link href="/privacidad#cookies" className="enlace">Más información</Link></p>
          {detalle && <div className="mt-1 flex flex-wrap gap-x-6">{([["Contar visitas (Google Analytics)", an, setAn], ["Anuncios (Google AdSense)", ad, setAd]] as const).map(([t, v, f]) => <label key={t} className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={v} onChange={(e) => f(e.target.checked)} /> {t}</label>)}</div>}
        </div>
        <div className="mt-2 flex flex-wrap gap-2 md:mt-0">
          <button type="button" className="boton flex-1 md:flex-none" onClick={() => decidir(false, false)}>Rechazar</button>
          <button type="button" className="boton flex-1 md:flex-none" onClick={() => decidir(true, true)}>Aceptar</button>
          <button type="button" className="min-h-11 px-2 font-bold underline underline-offset-4" onClick={() => (detalle ? decidir(an, ad) : setDetalle(true))}>{detalle ? "Guardar" : "Elegir"}</button>
        </div>
      </div>
    </section>
  );
}
export default function Cookies() { return useMontado() ? <Aviso /> : null; }
export function BotonCookies({ className = "" }: { className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("vl-cookies"))}>Cambiar cookies</button>;
}
