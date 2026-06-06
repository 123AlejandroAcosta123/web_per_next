export const siteConfig = {
  name: "Portafolio Profesional",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.tudominio.com",
  locale: "es_CO",
  description:
    "Portafolio profesional con proyectos realizados, casos de exito, articulos y servicios especializados.",
  routes: ["", "/acerca-de-mi", "/trabajos", "/casos-de-exito", "/blog", "/contacto"]
} as const;
