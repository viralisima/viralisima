import Link from "next/link";
import { BotonCookies } from "@/components/Cookies";

export const metadata = {
  title: "Política de Privacidad",
  description: "Cómo tratamos tus datos en Viralísima. Transparencia total.",
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-white">
      <article className="max-w-3xl mx-auto px-4 py-12 prose prose-slate prose-lg">
        <Link href="/" className="inline-flex items-center min-h-11 text-sm text-slate-500 hover:text-slate-900 no-underline">
          ← Viralísima
        </Link>

        <h1>Política de Privacidad</h1>
        <p>
          <em>Última actualización: 26 de diciembre de 2026</em>
        </p>

        <p>
          En <strong>Viralísima</strong> (viralisima.com) nos tomamos tu
          privacidad muy en serio. Este documento explica qué datos recogemos,
          para qué los usamos y qué derechos tienes.
        </p>

        <h2>1. ¿Qué datos recogemos?</h2>
        <p>
          La mayoría de nuestros tests y herramientas funcionan{" "}
          <strong>completamente en tu navegador</strong> y no almacenan datos
          personales. Sin embargo, sí recogemos información anónima con fines
          analíticos y técnicos:
        </p>
        <ul>
          <li>
            <strong>Analíticas básicas</strong> a través de Vercel Analytics:
            páginas visitadas, país aproximado, dispositivo, navegador. No
            identificamos usuarios individuales.
          </li>
          <li>
            <strong>Partidas y rachas:</strong> se guardan en el almacenamiento
            de tu navegador y no salen de él. Los dibujos de «Dibuja y la IA
            adivina» se analizan en tu aparato y no se envían ni se guardan.
          </li>
          <li>
            <strong>Google Analytics</strong>, sólo si lo aceptas: páginas
            visitadas, país aproximado y tipo de aparato, con cookies.
          </li>
          <li>
            <strong>Publicidad de Google AdSense</strong>, sólo si la aceptas.
          </li>
          <li>
            <strong>Rankings:</strong> si guardas una puntuación, el apodo que
            escribas y la marca se publican en el ranking de ese juego.
          </li>
        </ul>

        <h2>2. ¿Qué NO hacemos?</h2>
        <ul>
          <li>No vendemos tus datos. Google sólo los recibe si aceptas sus cookies.</li>
          <li>
            No requerimos registro. Puedes usar Viralísima sin dar tu nombre,
            email ni teléfono.
          </li>
          <li>
            Los resultados de tus tests no se guardan en nuestros servidores
            (excepto si decides compartirlos públicamente).
          </li>
        </ul>

        <h2 id="cookies">3. Cookies</h2>
        <p>
          Al entrar te preguntamos si aceptas las cookies de Google. Hasta que
          no dices que sí, no se carga ni Google Analytics ni Google AdSense.
          Puedes aceptar sólo una de las dos cosas, y la web funciona igual si
          las rechazas. Tu respuesta se guarda un año en tu navegador.
        </p>
        <ul>
          <li>
            <strong>_ga y _ga_*</strong> (Google Analytics): distinguen una
            visita de otra para contarlas. Duran hasta dos años.
          </li>
          <li>
            <strong>__gads, __gpi, IDE y similares</strong> (Google AdSense):
            eligen y miden los anuncios, que pueden ser personalizados. Duran
            hasta trece meses.
          </li>
        </ul>
        <p>
          Para cambiar de opinión: <BotonCookies className="cursor-pointer font-bold underline" />.
          Google explica qué hace con estos datos en{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">
            su página para sitios asociados
          </a>
          .
        </p>

        <h2>4. Análisis</h2>
        <p>
          Usamos <strong>Vercel Analytics</strong> y{" "}
          <strong>Vercel Speed Insights</strong> para medir el rendimiento del
          sitio. Estos servicios recogen datos anónimos agregados, sin cookies
          ni identificadores personales.
        </p>

        <h2>5. Tus derechos (RGPD / LFPDPPP)</h2>
        <p>
          Si estás en la Unión Europea o en algún país con legislación
          equivalente (México, Argentina, Colombia, etc.), tienes derecho a:
        </p>
        <ul>
          <li>Acceder, rectificar o eliminar tus datos</li>
          <li>Oponerte al tratamiento de tus datos</li>
          <li>Portabilidad de tus datos</li>
          <li>Retirar tu consentimiento en cualquier momento</li>
        </ul>
        <p>
          Para ejercer cualquiera de estos derechos, escríbenos a{" "}
          <a href="mailto:info@viralisima.com">info@viralisima.com</a>.
        </p>

        <h2>6. Menores de edad</h2>
        <p>
          El contenido de Viralísima es apto para todas las edades. Si eres
          menor de 14 años, recomendamos que uses la web con supervisión de un
          adulto responsable.
        </p>

        <h2>7. Cambios en esta política</h2>
        <p>
          Podemos actualizar esta política ocasionalmente. La fecha al inicio
          del documento indica cuándo fue la última modificación. Te
          recomendamos revisarla periódicamente.
        </p>

        <h2>8. Contacto</h2>
        <p>
          Para cualquier duda sobre esta política o sobre tus datos, escríbenos
          a <a href="mailto:info@viralisima.com">info@viralisima.com</a>.
        </p>
      </article>
    </main>
  );
}
