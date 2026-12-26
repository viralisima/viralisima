import EdadMental from "@/components/EdadMental";
import TextoSeo from "@/components/TextoSeo";
import { textoCon } from "@/data/textos-seo";

export const metadata = {
  title: "Test de edad mental gratis: 8 preguntas",
  description:
    "Calcula tu edad mental en 1 minuto. 8 preguntas rápidas y te calculamos un número exacto. Divertido y compartible.",
  alternates: { canonical: "https://www.viralisima.com/edad-mental" },
  openGraph: {
    title: "Test de edad mental | Viralísima",
    description: "¿Qué edad tiene tu cerebro?",
    url: "https://www.viralisima.com/edad-mental",
    images: [{ url: "/api/og?quiz=edad-mental", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return (
    <>
      <EdadMental />
      <TextoSeo texto={textoCon("edad-mental")} />
    </>
  );
}
