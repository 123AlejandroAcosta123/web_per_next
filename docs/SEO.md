# Guia SEO inicial

## Configuracion base

- Definir `NEXT_PUBLIC_SITE_URL` con el dominio final.
- Mantener titulos entre 50 y 60 caracteres cuando sea posible.
- Mantener descripciones entre 140 y 160 caracteres cuando sea posible.
- Usar una sola etiqueta `h1` por pagina.
- Publicar contenido con slugs claros: `/blog/nombre-del-articulo`.

## Archivos incluidos

- `apps/web/app/robots.ts`
- `apps/web/app/sitemap.ts`

Next.js publicara estos archivos como `/robots.txt` y `/sitemap.xml`.

## Pendientes al tener dominio

- Configurar Google Search Console.
- Configurar Bing Webmaster Tools.
- Crear `og-image.jpg` por defecto.
- Agregar analitica respetuosa con privacidad.
- Generar sitemap dinamico desde CMS o base de datos si el contenido crece.
