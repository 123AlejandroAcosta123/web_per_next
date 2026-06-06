import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogArticleEffects } from "../../../components/BlogArticleEffects";
import { BlogComments } from "../../../components/BlogComments";
import { JsonLd } from "../../../components/JsonLd";
import {
  getApprovedComments,
  getPostBySlug,
  getReadingTime,
  getRelatedPosts
} from "../../../lib/blog";
import { siteConfig } from "../../../lib/site";

type BlogArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

function absoluteUrl(value: string) {
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return `${siteConfig.url}${value}`;
}

export async function generateMetadata({
  params
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "Articulo no encontrado"
    };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`
    },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      images: [absoluteUrl(post.image)],
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.author],
      tags: post.tags,
      url: `${siteConfig.url}/blog/${post.slug}`
    }
  };
}

function getBlocks(content: string) {
  return stripHtml(content)
    .split("\n\n")
    .filter((block) => block.trim().length > 0);
}

type TocItem = {
  href: string;
  label: string;
};

function createHeadingId(label: string, index: number) {
  const slug = label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  return slug ? `contenido-${slug}` : `contenido-${index + 1}`;
}

function decodeBasicEntities(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

function extractHeadingText(value: string) {
  return decodeBasicEntities(stripHtml(value)).replace(/\s+/g, " ").trim();
}

function getBlockToc(blocks: string[]) {
  return blocks.slice(0, 6).map((block, index) => {
    const clean = block.replace(/^- /gm, "").trim();
    const label = clean.split(/\s+/).slice(0, 6).join(" ");

    return {
      href: `#bloque-${index + 1}`,
      label: label.length > 44 ? `${label.slice(0, 44)}...` : label
    };
  });
}

function getHeadingToc(content: string) {
  const headings: TocItem[] = [];
  const seenIds = new Map<string, number>();

  content.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_match, innerContent) => {
    const label = extractHeadingText(String(innerContent));

    if (!label) {
      return "";
    }

    const baseId = createHeadingId(label, headings.length);
    const seenCount = seenIds.get(baseId) ?? 0;
    const id = seenCount > 0 ? `${baseId}-${seenCount + 1}` : baseId;

    seenIds.set(baseId, seenCount + 1);
    headings.push({
      href: `#${id}`,
      label: label.length > 48 ? `${label.slice(0, 48)}...` : label
    });

    return "";
  });

  return headings.slice(0, 8);
}

function addHeadingAnchors(content: string) {
  const seenIds = new Map<string, number>();

  return content.replace(
    /<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, rawAttributes, innerContent) => {
      if (/\sid\s*=/.test(String(rawAttributes))) {
        return match;
      }

      const label = extractHeadingText(String(innerContent));

      if (!label) {
        return match;
      }

      const baseId = createHeadingId(label, seenIds.size);
      const seenCount = seenIds.get(baseId) ?? 0;
      const id = seenCount > 0 ? `${baseId}-${seenCount + 1}` : baseId;

      seenIds.set(baseId, seenCount + 1);

      return `<h2${rawAttributes} id="${id}">${innerContent}</h2>`;
    }
  );
}

function renderContent(blocks: string[]) {
  return blocks.map((block, index) => {
    const id = `bloque-${index + 1}`;

    if (block.trim().startsWith("- ")) {
      return (
        <ul id={id} key={block}>
          {block
            .split("\n")
            .filter(Boolean)
            .map((item) => (
              <li key={item}>{item.replace(/^- /, "")}</li>
            ))}
        </ul>
      );
    }

    if (block.trim().startsWith("> ")) {
      return (
        <blockquote id={id} key={block}>
          {block.replace(/^> /, "")}
        </blockquote>
      );
    }

    return (
      <p id={id} key={block}>
        {block}
      </p>
    );
  });
}

function hasRichHtml(content: string) {
  return /<\/?[a-z][\s\S]*>/i.test(content);
}

function stripHtml(content: string) {
  return content
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h1|h2|h3|h4|li|blockquote)>/gi, "\n\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sanitizeRichHtml(content: string) {
  const allowedTags = new Set([
    "a",
    "aside",
    "b",
    "blockquote",
    "br",
    "code",
    "em",
    "figcaption",
    "figure",
    "h1",
    "h2",
    "h3",
    "h4",
    "hr",
    "i",
    "img",
    "li",
    "mark",
    "ol",
    "p",
    "pre",
    "s",
    "span",
    "strong",
    "u",
    "ul"
  ]);

  const isSafeUrl = (value: string) => {
    const normalizedValue = value.trim().toLowerCase();

    return (
      normalizedValue.startsWith("/") ||
      normalizedValue.startsWith("#") ||
      normalizedValue.startsWith("http://") ||
      normalizedValue.startsWith("https://") ||
      normalizedValue.startsWith("mailto:")
    );
  };
  const isSafeColor = (value: string) =>
    /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim());
  const isSafeId = (value: string) => /^[a-z0-9-]+$/i.test(value.trim());
  const sanitizeStyle = (tagName: string, value: string) => {
    const allowedStyles: string[] = [];

    value.split(";").forEach((declaration) => {
      const [rawProperty, ...rawValueParts] = declaration.split(":");
      const property = rawProperty?.trim().toLowerCase();
      const styleValue = rawValueParts.join(":").trim();

      if (
        property === "text-align" &&
        ["h1", "h2", "h3", "h4", "p"].includes(tagName) &&
        ["left", "center", "right", "justify"].includes(styleValue.toLowerCase())
      ) {
        allowedStyles.push(`text-align: ${styleValue.toLowerCase()}`);
      }

      if (
        ["color", "background-color"].includes(property) &&
        ["mark", "span"].includes(tagName) &&
        isSafeColor(styleValue)
      ) {
        allowedStyles.push(`${property}: ${styleValue}`);
      }
    });

    return allowedStyles.join("; ");
  };

  return content
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>[\s\S]*?<\/embed>/gi, "")
    .replace(/<\/?([a-z][a-z0-9]*)\b([^>]*)>/gi, (match, rawTagName, rawAttributes) => {
      const tagName = String(rawTagName).toLowerCase();

      if (!allowedTags.has(tagName)) {
        return "";
      }

      if (match.startsWith("</")) {
        return `</${tagName}>`;
      }

      const attributes = String(rawAttributes);
      const safeAttributes: string[] = [];

      attributes.replace(
        /\s([a-z0-9:-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/gi,
        (_attributeMatch, rawName, _rawValue, doubleQuoted, singleQuoted, unquoted) => {
          const name = String(rawName).toLowerCase();
          const value = String(doubleQuoted ?? singleQuoted ?? unquoted ?? "");

          if (name === "style") {
            const safeStyle = sanitizeStyle(tagName, value);

            if (safeStyle) {
              safeAttributes.push(`style="${safeStyle.replace(/"/g, "&quot;")}"`);
            }

            return "";
          }

          if (
            ["h1", "h2", "h3", "h4"].includes(tagName) &&
            name === "id" &&
            isSafeId(value)
          ) {
            safeAttributes.push(`id="${value.replace(/"/g, "&quot;")}"`);
          }

          if (name.startsWith("on") || name === "srcdoc") {
            return "";
          }

          if (tagName === "a" && name === "href" && isSafeUrl(value)) {
            safeAttributes.push(
              `href="${value.replace(/"/g, "&quot;")}" rel="noopener noreferrer" target="_blank"`
            );
          }

          if (tagName === "img" && name === "src" && isSafeUrl(value)) {
            safeAttributes.push(`src="${value.replace(/"/g, "&quot;")}" loading="lazy"`);
          }

          if (tagName === "img" && name === "alt") {
            safeAttributes.push(`alt="${value.replace(/"/g, "&quot;")}"`);
          }

          if (tagName === "aside" && name === "class" && value === "content-info-block") {
            safeAttributes.push('class="content-info-block"');
          }

          return "";
        }
      );

      const suffix = match.endsWith("/>") || ["br", "hr", "img"].includes(tagName) ? " /" : "";

      return `<${tagName}${safeAttributes.length ? ` ${safeAttributes.join(" ")}` : ""}${suffix}>`;
    });
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [relatedPosts, comments] = await Promise.all([
    getRelatedPosts(post),
    getApprovedComments(post.id)
  ]);
  const isRichContent = hasRichHtml(post.content);
  const contentBlocks = getBlocks(post.content);
  const contentWithAnchors = isRichContent ? addHeadingAnchors(post.content) : post.content;
  const headingToc = isRichContent ? getHeadingToc(contentWithAnchors) : [];
  const toc = headingToc.length > 0 ? headingToc : getBlockToc(contentBlocks);
  const formattedDate = new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(new Date(post.publishedAt));

  return (
    <main className="blog-article">
      <BlogArticleEffects />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.metaDescription || post.excerpt,
          image: absoluteUrl(post.image),
          author: {
            "@type": "Person",
            name: post.author
          },
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`
        }}
      />

      <article>
        <header className="blog-article-hero">
          <div className="blog-article-hero__media">
          <Image
            alt=""
            fill
            priority
              sizes="100vw"
            src={post.image}
          />
          </div>
          <div className="blog-article-hero__overlay" />

          <div className="blog-article-hero__content">
            <Link href="/blog">Volver al blog</Link>
            <div className="blog-article-hero__meta">
              <span>{post.category}</span>
              <time dateTime={post.publishedAt}>{formattedDate}</time>
              <span>{post.author}</span>
              <span>{getReadingTime(post.content)}</span>
            </div>
            <h1>
              {post.title.split(" ").map((word, index) => (
                <span className="blog-article-hero__word" key={`${word}-${index}`}>
                  {word}
                </span>
              ))}
            </h1>
            <p className="blog-article-hero__excerpt">{post.excerpt}</p>
          </div>
        </header>

        <div className="blog-article__inner">
          <aside className="blog-article-toc" aria-label="Tabla de contenidos">
            <span>Contenido</span>
            {toc.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </aside>

          <div className="blog-article-share" aria-label="Compartir articulo">
            <span>Compartir</span>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${siteConfig.url}/blog/${post.slug}`)}`}
              rel="noreferrer"
              target="_blank"
            >
              LinkedIn
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`${siteConfig.url}/blog/${post.slug}`)}&text=${encodeURIComponent(post.title)}`}
              rel="noreferrer"
              target="_blank"
            >
              X
            </a>
          </div>

          {isRichContent ? (
            <div
              className="blog-article__content"
              dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(contentWithAnchors) }}
            />
          ) : (
            <div className="blog-article__content">{renderContent(contentBlocks)}</div>
          )}

          <BlogComments comments={comments} postId={post.id} />

          <section className="blog-article__cta">
            <p>¿Quieres convertir una idea digital en una experiencia de alto nivel?</p>
            <Link href="/contacto">Hablemos de tu proyecto</Link>
          </section>

          {relatedPosts.length > 0 ? (
            <aside className="blog-article__related" aria-label="Articulos relacionados">
              <h2>Articulos relacionados</h2>
              <div>
                {relatedPosts.map((relatedPost) => (
                  <Link href={`/blog/${relatedPost.slug}`} key={relatedPost.id}>
                    <span>{relatedPost.category}</span>
                    <strong>{relatedPost.title}</strong>
                  </Link>
                ))}
              </div>
            </aside>
          ) : null}
        </div>
      </article>
    </main>
  );
}
