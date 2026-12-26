import { ImageResponse } from "next/og";
import { getQuiz } from "@/data/quizzes";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("quiz") || "";
  const resultId = searchParams.get("result");
  const quiz = getQuiz(slug);

  // Si piden resultado específico, mostrar el resultado
  if (quiz && resultId) {
    const r = quiz.results.find((x) => x.id === resultId);
    if (r) {
      return new ImageResponse(
        (
          <div
            style={{
              height: "100%",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              background: "#17155C",
              padding: 70,
              color: "white",
              fontFamily: "sans-serif",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 40, fontWeight: 700, opacity: 0.85, marginBottom: 10 }}>
              Me salió…
            </div>
            <div style={{ fontSize: 160 }}>{r.emoji}</div>
            <div style={{ fontSize: 80, fontWeight: 900, marginTop: 10, marginBottom: 20 }}>
              {r.title}
            </div>
            <div style={{ fontSize: 26, opacity: 0.9, maxWidth: 900 }}>
              {quiz.title}
            </div>
            <div style={{ fontSize: 22, marginTop: 30, fontWeight: 700, opacity: 0.85 }}>
              viralisima.com
            </div>
          </div>
        ),
        { width: 1200, height: 630 },
      );
    }
  }

  const titulo = (searchParams.get("titulo") || "").slice(0, 70);
  const title = quiz?.title || titulo || "Juegos gratis en español";
  const subtitle = quiz?.subtitle || "Gratis y sin registro, en el móvil o el ordenador";
  const emoji = quiz?.emoji || "";
  const bg = "#FFC400";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          background: bg,
          padding: 80,
          color: "#17155C",
          fontFamily: "sans-serif",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontSize: 140 }}>{emoji}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}>
            {title}
          </div>
          <div style={{ fontSize: 32 }}>{subtitle}</div>
          <div style={{ fontSize: 28, marginTop: 30, fontWeight: 700 }}>
            viralisima.com
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
