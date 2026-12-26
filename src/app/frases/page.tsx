import FrasesGenerator from "@/components/FrasesGenerator";
import TextoSeo from "@/components/TextoSeo";
import { textoCon } from "@/data/textos-seo";

export const metadata = {
  title: "Frases para Instagram, TikTok y WhatsApp",
  description:
    "Frases para Instagram listas para copiar: motivacionales, románticas, sarcásticas, reflexivas, de fiesta, de autoestima y para la bio. Gratis.",
  alternates: { canonical: "https://www.viralisima.com/frases" },
  openGraph: {
    title: "Frases para Instagram, TikTok y WhatsApp | Viralísima",
    description: "La frase perfecta para tu próximo post.",
    url: "https://www.viralisima.com/frases",
    images: [{ url: "/api/og?quiz=frases", width: 1200, height: 630 }],
  },
};

export default function FrasesPage() {
  return (
    <>
      <FrasesGenerator />
      <TextoSeo texto={textoCon("frases")} />
    </>
  );
}
