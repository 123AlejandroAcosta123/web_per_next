"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const serviceBadges = [
  "Paginas web / Paginas informativas",
  "UI/UX",
  "SEO tecnico",
  "Ecommerce / Tinedas digitales",
  "Landing pages / Páginas de venta",
];

export function HeroBanner() {
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cleanup = () => {};

    async function animateHero() {
      const { gsap } = await import("gsap");
      const context = gsap.context(() => {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out", duration: 1 }
        });

        timeline
          .from("[data-hero-nav]", { y: -14, opacity: 0 })
          .from("[data-hero-kicker]", { x: -18, opacity: 0 }, "-=0.65")
          .from("[data-hero-copy]", { y: 16, opacity: 0 }, "-=0.75")
          .from("[data-hero-cta]", { scale: 0.92, opacity: 0 }, "-=0.65")
          .from("[data-hero-title]", { y: 60, opacity: 0 }, "-=0.7")
          .from("[data-hero-badge]", { y: 20, opacity: 0, stagger: 0.08 }, "-=0.55");

        gsap.to("[data-hero-portrait]", {
          y: -28,
          scale: 1.025,
          duration: 3.6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true
        });
      }, scopeRef);

      cleanup = () => context.revert();
    }

    animateHero();

    return () => cleanup();
  }, []);

  return (
    <section className="hero-banner" ref={scopeRef}>
      <div className="hero-banner__portrait-wrap" data-hero-parallax-portrait>
        <Image
          className="hero-banner__portrait hero-banner__portrait--desktop"
          src="/alejandro-hero.png"
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 0px, 100vw"
          data-hero-portrait
        />
        <Image
          className="hero-banner__portrait hero-banner__portrait--mobile"
          src="/hero-neon-portrait.png"
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 100vw, 0px"
          data-hero-portrait
        />
      </div>
      <div className="hero-banner__shade" data-hero-parallax-shade />

      <nav className="hero-banner__nav" aria-label="Navegacion principal" data-hero-nav>
        <a className="brand-pill" href="/">
          <span className="brand-pill__mark" />
          Alejandro Acosta
        </a>
      </nav>

      <div className="hero-banner__intro" data-hero-parallax-copy>
        <p className="hero-banner__chip" data-hero-kicker>
          Desarrollo de paginas web
        </p>
        <h1 className="hero-banner__headline" data-hero-copy>
          Paginas web
          <br />
          Tiendas digitales
          <br />
          Posicionamiento
        </h1>
      </div>

      <div className="hero-banner__summary" data-hero-copy>
        <p>
          Construyo experiencias digitales rapidas, visuales y preparadas para
          posicionar marcas, servicios y proyectos con una base tecnica solida.
        </p>
        <a className="hero-banner__cta" href="/contacto" data-hero-cta>
          Ver trabajos
        </a>
      </div>

      <p className="hero-banner__name" data-hero-title data-hero-parallax-title>
        Alejandro
      </p>

      <div className="hero-banner__services" aria-label="Servicios destacados">
        {serviceBadges.map((badge) => (
          <span className="hero-banner__badge" key={badge} data-hero-badge>
            {badge}
          </span>
        ))}
      </div>
    </section>
  );
}
