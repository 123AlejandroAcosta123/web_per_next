# Decisiones tecnicas

## Rol de desarrollo

La arquitectura se plantea como una agencia profesional: separacion clara entre sitio publico, API, componentes compartidos, configuracion y documentacion.

## Lenguajes y tecnologias

- TypeScript como lenguaje principal en frontend y backend.
- Next.js para el sitio publico porque permite renderizado estatico y del lado servidor, metadata por ruta, `sitemap`, `robots` y buen rendimiento.
- React para construir interfaces reutilizables y escalables.
- Node.js con Fastify para el backend por su velocidad, bajo overhead y buena experiencia con TypeScript.
- GSAP para animaciones del banner principal en el navegador.
- Socket.IO queda disponible en la API para futuras animaciones o eventos dinamicos en tiempo real.

## Beneficios SEO

- HTML renderizado desde servidor o generado estaticamente, mas facil de rastrear por buscadores.
- Metadata especifica por pagina.
- URLs limpias para blog, trabajos y casos de exito.
- Sitemap y robots configurados desde el inicio.
- Base lista para datos estructurados JSON-LD.

## Beneficios de agilidad

- Un solo lenguaje en todo el proyecto reduce friccion entre frontend y backend.
- Monorepo con paquetes compartidos para evitar duplicacion.
- Next.js acelera la construccion de paginas publicas, landing pages y contenido editorial.
- El endpoint `/banner/animation` puede alimentar configuraciones dinamicas del hero sin acoplarlas al componente visual.
