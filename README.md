# Portafolio Profesional

Proyecto de portafolio para presentar trabajos realizados, casos de exito, blog, servicios y canales de contacto.

## Stack recomendado

- Frontend: Next.js + React + TypeScript.
- Backend: Node.js + Fastify + TypeScript.
- Estilos: CSS Modules o Tailwind CSS, segun el sistema visual final.
- Contenido SEO: rutas estaticas, metadata por pagina, sitemap y robots.

## Estructura

```text
apps/
  web/        Sitio publico optimizado para SEO.
  api/        API para formularios, contenido dinamico e integraciones.
packages/
  ui/         Componentes compartidos.
  config/     Configuraciones compartidas.
docs/         Decisiones tecnicas, SEO y procesos.
scripts/      Automatizaciones del proyecto.
```

## Comandos

```bash
npm install
npm run dev:web
npm run dev:api
```

Antes de publicar, actualiza `NEXT_PUBLIC_SITE_URL` con el dominio real del sitio.
