"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { BlogPost } from "../lib/blog";

type LatestNewsSectionProps = {
  posts: BlogPost[];
};

export function LatestNewsSection({ posts }: LatestNewsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scrollCarousel = (direction: "previous" | "next") => {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    carousel.scrollBy({
      behavior: "smooth",
      left: direction === "next" ? carousel.clientWidth * 0.72 : -carousel.clientWidth * 0.72
    });
  };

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
          ".latest-news__eyebrow, .latest-news h2, .latest-news__intro, .latest-news__all, .latest-news__stat",
          {
            autoAlpha: 0,
            y: 34
          },
          {
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionElement,
              start: "top 72%",
              toggleActions: "play none none reverse"
            },
            stagger: 0.07,
            y: 0
          }
        );

        gsap.fromTo(
          ".latest-news-card",
          {
            autoAlpha: 0,
            rotate: -1.5,
            x: 72
          },
          {
            autoAlpha: 1,
            duration: 0.95,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: ".latest-news__carousel",
              start: "top 78%",
              toggleActions: "play none none reverse"
            },
            rotate: 0,
            stagger: 0.12,
            x: 0
          },
        );

        gsap.to(".latest-news-card__media img", {
          ease: "none",
          yPercent: -8,
          scrollTrigger: {
            trigger: sectionElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }, sectionElement);

      cleanup = () => context.revert();
    }

    setupAnimation();

    return () => cleanup();
  }, []);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="latest-news" ref={sectionRef} aria-labelledby="latest-news-title">
      <div className="latest-news__inner">
        <aside className="latest-news__header">
          <p className="latest-news__eyebrow">Blog</p>
          <h2 id="latest-news-title">Estrategia digital en claro</h2>
          <p className="latest-news__intro">
            Ideas accionables sobre desarrollo web, SEO, tecnologia y experiencias
            digitales para marcas que quieren crecer con criterio.
          </p>
          <div className="latest-news__stat">
            <strong>{posts.length.toString().padStart(2, "0")}</strong>
            <span>publicaciones recientes</span>
          </div>
          <Link className="latest-news__all" href="/blog">
            Ver todas las noticias
            <span aria-hidden="true">-&gt;</span>
          </Link>
        </aside>

        <div className="latest-news__carousel-shell">
          <div className="latest-news__controls" aria-label="Controles del carrusel">
            <button onClick={() => scrollCarousel("previous")} type="button">
              &lt;
            </button>
            <button onClick={() => scrollCarousel("next")} type="button">
              &gt;
            </button>
          </div>

          <div ref={carouselRef} className="latest-news__carousel" aria-label="Carrusel de noticias">
            <div className="latest-news__track">
              {posts.map((post) => (
                <article className="latest-news-card" key={post.id}>
                  <Link href={`/blog/${post.slug}`} aria-label={`Leer ${post.title}`}>
                    <div className="latest-news-card__media">
                      <Image
                        alt=""
                        fill
                        sizes="(max-width: 760px) 86vw, (max-width: 1100px) 52vw, 42vw"
                        src={post.image}
                      />
                    </div>
                    <div className="latest-news-card__content">
                      <div className="latest-news-card__meta">
                        <span>{post.category}</span>
                        <time dateTime={post.publishedAt}>
                          {new Intl.DateTimeFormat("es-CO", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          }).format(new Date(post.publishedAt))}
                        </time>
                      </div>
                      <h3>{post.title}</h3>
                      <p>{post.excerpt}</p>
                      <span className="latest-news-card__link">Leer mas</span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
