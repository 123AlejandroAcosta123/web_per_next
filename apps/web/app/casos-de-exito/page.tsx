import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Casos de Exito",
  description:
    "Casos de exito con resultados, contexto del reto, solucion implementada e impacto logrado.",
  alternates: {
    canonical: "/casos-de-exito"
  }
};

export default function SuccessCasesPage() {
  return (
    <main className="page">
      <h1>Casos de Exito</h1>
      <p>Historias de proyectos con objetivos, proceso y resultados medibles.</p>
    </main>
  );
}
