import { Lista } from "@/components/Rejilla";
import { TESTS } from "@/data/catalogo";
import { QUIZZES } from "@/data/quizzes";

export const metadata = {
  title: "Tests de personalidad y trivias gratis",
  description: "Tests de personalidad, trivias de cultura, edad mental, aura y compatibilidad. Se contestan en un minuto y sin registro.",
  alternates: { canonical: "https://www.viralisima.com/tests" },
};
export default function Page() {
  const q = (t: boolean) => QUIZZES.filter((x) => (x.type === "trivia") === t).map((x) => [`/quiz/${x.slug}`, x.title, x.emoji] as [string, string, string]);
  return (
    <main className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="titulo text-4xl sm:text-6xl">Tests y trivias</h1>
      <p className="mt-3 text-lg">Son para divertirse: ninguno es un diagnóstico.</p>
      <h2 className="titulo mb-3 mt-10 text-2xl">De personalidad</h2><Lista items={[...TESTS, ...q(false)]} />
      <h2 className="titulo mb-3 mt-10 text-2xl">Trivias</h2><Lista items={q(true)} />
    </main>
  );
}
