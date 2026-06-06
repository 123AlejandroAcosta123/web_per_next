import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trabajos Realizados",
  description:
    "Seleccion de trabajos realizados, proyectos destacados y entregables profesionales.",
  alternates: {
    canonical: "/trabajos"
  }
};

export default function WorksPage() {
  return (
    <main className="page">
      <h1>Trabajos Realizados</h1>
      <p>Galeria de proyectos preparada para mostrar experiencia y calidad.</p>
    </main>
  );
}
