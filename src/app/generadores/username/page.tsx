import UsernameGenerator from "@/components/UsernameGenerator";
import TextoSeo from "@/components/TextoSeo";
import { textoCon } from "@/data/textos-seo";

export const metadata = {
  title: "Nombres para Instagram y TikTok: generador gratis",
  description:
    "Nombres para Instagram, TikTok y X a partir del tuyo: estéticos, gamer, cool, minimal, divertidos o profesionales. Gratis y sin registro.",
  alternates: { canonical: "https://www.viralisima.com/generadores/username" },
  openGraph: {
    title: "Nombres para Instagram y TikTok | Viralísima",
    description: "Encuentra el @ perfecto para tus redes.",
    url: "https://www.viralisima.com/generadores/username",
    images: [{ url: "/api/og?quiz=username", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return (
    <>
      <UsernameGenerator />
      <TextoSeo texto={textoCon("generadores/username")} />
    </>
  );
}
