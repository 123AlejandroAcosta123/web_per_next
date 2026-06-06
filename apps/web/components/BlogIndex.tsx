"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BlogPost } from "../lib/blog";

type BlogIndexProps = {
  posts: BlogPost[];
  categories: string[];
};

const dateFilters = [
  { label: "Todas", value: "all" },
  { label: "Ultimos 30 dias", value: "recent" },
  { label: "Este ano", value: "year" }
] as const;

function getClientReadingTime(content: string) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 190));

  return `${minutes} min de lectura`;
}

export function BlogIndex({ posts, categories }: BlogIndexProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [tag, setTag] = useState("Todas");
  const [author, setAuthor] = useState("Todos");
  const [dateFilter, setDateFilter] = useState<(typeof dateFilters)[number]["value"]>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const tags = useMemo(
    () => Array.from(new Set(posts.flatMap((post) => post.tags))).sort(),
    [posts]
  );

  const authors = useMemo(
    () => Array.from(new Set(posts.map((post) => post.author))).sort(),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const now = new Date();
    const currentYear = now.getFullYear();

    return posts.filter((post) => {
      const publishedAt = new Date(post.publishedAt);
      const matchesCategory = category === "Todas" || post.category === category;
      const matchesTag = tag === "Todas" || post.tags.includes(tag);
      const matchesAuthor = author === "Todos" || post.author === author;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [post.title, post.excerpt, post.category, post.author, post.tags.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "recent" &&
          now.getTime() - publishedAt.getTime() <= 30 * 24 * 60 * 60 * 1000) ||
        (dateFilter === "year" && publishedAt.getFullYear() === currentYear);

      return matchesCategory && matchesTag && matchesAuthor && matchesQuery && matchesDate;
    });
  }, [author, category, dateFilter, posts, query, tag]);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const sectionElement = section;
    let cleanup = () => {};

    async function setupAnimation() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        gsap.fromTo(
          ".blog-magazine__eyebrow, .blog-magazine__title-word, .blog-magazine__intro",
          { autoAlpha: 0, y: 34 },
          {
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.055,
            y: 0
          }
        );

        if (window.matchMedia("(min-width: 761px)").matches) {
          gsap.fromTo(
            ".blog-magazine-sidebar",
            { autoAlpha: 0, x: -28 },
            {
              autoAlpha: 1,
              duration: 0.9,
              ease: "power3.out",
              x: 0
            }
          );
        } else {
          gsap.set(".blog-magazine-sidebar", { clearProps: "opacity,transform,visibility" });
        }
      }, sectionElement);

      cleanup = () => context.revert();
    }

    setupAnimation();

    return () => cleanup();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const sectionElement = section;
    let cleanup = () => {};

    async function animateArticles() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        gsap.fromTo(
          ".blog-magazine-post",
          { autoAlpha: 0, filter: "blur(12px)", y: 70 },
          {
            autoAlpha: 1,
            duration: 0.85,
            ease: "power3.out",
            filter: "blur(0px)",
            stagger: 0.09,
            y: 0
          }
        );
      }, sectionElement);

      cleanup = () => context.revert();
    }

    animateArticles();

    return () => cleanup();
  }, [filteredPosts]);

  return (
    <section className="blog-index blog-magazine" ref={sectionRef} aria-labelledby="blog-index-title">
      <button
        className="blog-magazine-drawer-button"
        onClick={() => setFiltersOpen(true)}
        type="button"
      >
        Filtros
      </button>
      <span
        className="blog-magazine-drawer-backdrop"
        data-open={filtersOpen}
        onClick={() => setFiltersOpen(false)}
      />
      <aside
        className="blog-magazine-sidebar"
        aria-label="Filtros del blog"
        data-open={filtersOpen}
      >
        <div className="blog-magazine-sidebar__inner">
          <button
            className="blog-magazine-sidebar__close"
            onClick={() => setFiltersOpen(false)}
            type="button"
          >
            Cerrar
          </button>
          <label className="blog-magazine-search">
            <span>Buscar</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="SEO, ecommerce, UX..."
            />
          </label>

          <div className="blog-magazine-count">
            <span>{filteredPosts.length}</span>
            <p>articulos encontrados</p>
          </div>

          <FilterGroup
            label="Categorias"
            value={category}
            items={["Todas", ...categories]}
            onChange={(value) => {
              setCategory(value);
              setFiltersOpen(false);
            }}
          />

          <FilterGroup
            label="Etiquetas"
            value={tag}
            items={["Todas", ...tags]}
            onChange={(value) => {
              setTag(value);
              setFiltersOpen(false);
            }}
          />

          <FilterGroup
            label="Fecha"
            value={dateFilter}
            items={dateFilters.map((filter) => filter.value)}
            labels={Object.fromEntries(dateFilters.map((filter) => [filter.value, filter.label]))}
            onChange={(value) => {
              setDateFilter(value as typeof dateFilter);
              setFiltersOpen(false);
            }}
          />

          <FilterGroup
            label="Autor"
            value={author}
            items={["Todos", ...authors]}
            onChange={(value) => {
              setAuthor(value);
              setFiltersOpen(false);
            }}
          />
        </div>
      </aside>

      <div className="blog-magazine__main">
        <header className="blog-magazine__header">
          <p className="blog-magazine__eyebrow">Blog / Revista digital</p>
          <h1 id="blog-index-title">
            {"Noticias y tendencias digitales".split(" ").map((word) => (
              <span className="blog-magazine__title-word" key={word}>
                {word}
              </span>
            ))}
          </h1>
          <p className="blog-magazine__intro">
            Ideas, guias y analisis sobre desarrollo web, SEO, tecnologia y
            experiencias digitales creadas para marcas que quieren crecer con criterio.
          </p>
        </header>

        <div className="blog-magazine__feed">
          {filteredPosts.map((post, index) => (
            <article className="blog-magazine-post" data-featured={index === 0} key={post.id}>
              <Link href={`/blog/${post.slug}`} aria-label={`Leer ${post.title}`}>
                <div className="blog-magazine-post__media">
                  <Image
                    alt=""
                    fill
                    loading={index === 0 ? "eager" : "lazy"}
                    priority={index === 0}
                    sizes="(max-width: 900px) 100vw, 64vw"
                    src={post.image}
                  />
                  <span>{post.category}</span>
                </div>
                <div className="blog-magazine-post__content">
                  <div className="blog-magazine-post__meta">
                    <time dateTime={post.publishedAt}>
                      {new Intl.DateTimeFormat("es-CO", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                      }).format(new Date(post.publishedAt))}
                    </time>
                    <span>{getClientReadingTime(post.content)}</span>
                    <span>{post.author}</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                  <span className="blog-magazine-post__link">Leer articulo</span>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="blog-magazine__empty">
            <span>No hay articulos con ese filtro.</span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("Todas");
                setTag("Todas");
                setAuthor("Todos");
                setDateFilter("all");
              }}
            >
              Limpiar filtros
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function FilterGroup({
  items,
  label,
  labels,
  onChange,
  value
}: {
  items: string[];
  label: string;
  labels?: Record<string, string>;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <div className="blog-magazine-filter">
      <p>{label}</p>
      <div>
        {items.map((item) => (
          <button
            data-active={value === item}
            key={item}
            onClick={() => onChange(item)}
            type="button"
          >
            {labels?.[item] ?? item}
          </button>
        ))}
      </div>
    </div>
  );
}
