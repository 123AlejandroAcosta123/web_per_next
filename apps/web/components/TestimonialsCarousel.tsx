"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

const testimonialCards = [
  {
    title: "Kevin",
    description: "Testimonio en video de cliente.",
    video: "/testimonio-kevin.mp4"
  },
  {
    title: "Carolina Aguilar",
    description: "Testimonio en video de cliente.",
    video: "/testimonio-carolina-aguilar.mp4"
  },
  {
    title: "Alejandro Rojas",
    description: "Testimonio en video de cliente.",
    video: "/testimonio-alejandro-rojas.mp4"
  },
  {
    title: "Marca Local",
    description: "El sitio comunico mejor el servicio y simplifico el contacto."
  },
  {
    title: "Fundador SaaS",
    description: "La interfaz quedo mas ordenada y alineada con el producto."
  },
  {
    title: "Equipo Creativo",
    description: "El proceso fue claro, visual y muy enfocado en resultados."
  },
  {
    title: "Tienda Digital",
    description: "La compra se siente mas simple y la marca se ve mas solida."
  },
  {
    title: "Cliente SEO",
    description: "La base tecnica ayudo a mejorar velocidad, estructura y alcance."
  },
  {
    title: "Consultoria",
    description: "La landing quedo directa, elegante y orientada a conversion."
  },
  {
    title: "Agencia Aliada",
    description: "La colaboracion fue fluida y cada entrega tuvo criterio visual."
  },
  {
    title: "Startup",
    description: "Los flujos quedaron mas entendibles para usuarios nuevos."
  },
  {
    title: "Cliente Marca",
    description: "La identidad digital se siente consistente en cada punto."
  }
];

const testimonialParticles = Array.from({ length: 72 }, (_, index) => {
  const x = (index * 37 + 9) % 100;
  const y = (index * 53 + 13) % 100;
  const size = index % 7 === 0 ? 6 : index % 4 === 0 ? 4 : 3;
  const tones = ["wine", "paper", "gray"] as const;
  const tone = tones[index % tones.length];

  return { x, y, size, tone };
});

const depthByOffset = ["far-left", "left", "center", "right", "far-right"] as const;

function getWrappedOffset(index: number, activeIndex: number, total: number) {
  const rawOffset = index - activeIndex;
  const midpoint = Math.floor(total / 2);

  if (rawOffset > midpoint) {
    return rawOffset - total;
  }

  if (rawOffset < -midpoint) {
    return rawOffset + total;
  }

  return rawOffset;
}

export function TestimonialsCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const particleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const activeTestimonial = testimonialCards[activeIndex];

  const updateVideoState = useCallback(() => {
    const hasPlayingVideo = videoRefs.current.some(
      (video) => video && !video.paused && !video.ended
    );

    setIsVideoPlaying(hasPlayingVideo);
  }, []);

  const pauseAllVideos = useCallback((exceptIndex?: number) => {
    videoRefs.current.forEach((video, index) => {
      if (video && index !== exceptIndex && !video.paused) {
        video.pause();
      }
    });

    window.setTimeout(updateVideoState, 0);
  }, [updateVideoState]);

  const slides = useMemo(
    () =>
      testimonialCards.map((card, index) => {
        const offset = getWrappedOffset(index, activeIndex, testimonialCards.length);
        return {
          ...card,
          depth: depthByOffset[offset + 2] ?? "hidden",
          offset
        };
      }),
    [activeIndex]
  );

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const scopedSection = section;
    let cleanup = () => {};

    async function setupParticles() {
      const { gsap } = await import("gsap");
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        return;
      }

      const particles = particleRefs.current.filter(Boolean) as HTMLSpanElement[];

      particles.forEach((particle, index) => {
        gsap.to(particle, {
          left: () => `${gsap.utils.random(4, 96)}%`,
          top: () => `${gsap.utils.random(6, 94)}%`,
          duration: 8 + (index % 9),
          ease: "sine.inOut",
          repeat: -1,
          repeatRefresh: true,
          yoyo: true
        });
      });

      const repelParticles = (event: MouseEvent) => {
        const bounds = scopedSection.getBoundingClientRect();
        const mouseX = event.clientX - bounds.left;
        const mouseY = event.clientY - bounds.top;
        const radius = 112;

        particles.forEach((particle) => {
          const particleBounds = particle.getBoundingClientRect();
          const particleX = particleBounds.left - bounds.left + particleBounds.width / 2;
          const particleY = particleBounds.top - bounds.top + particleBounds.height / 2;
          const deltaX = particleX - mouseX;
          const deltaY = particleY - mouseY;
          const distance = Math.hypot(deltaX, deltaY);

          if (distance < radius && distance > 0) {
            const force = (radius - distance) / radius;
            const pushX = (deltaX / distance) * force * 92;
            const pushY = (deltaY / distance) * force * 92;

            gsap.to(particle, {
              x: pushX,
              y: pushY,
              duration: 0.34,
              ease: "power2.out",
              overwrite: "auto"
            });
          }
        });
      };

      scopedSection.addEventListener("mousemove", repelParticles);

      cleanup = () => {
        scopedSection.removeEventListener("mousemove", repelParticles);
        gsap.killTweensOf(particles);
      };
    }

    setupParticles();

    return () => cleanup();
  }, []);

  useEffect(() => {
    if (isVideoPlaying) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonialCards.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isVideoPlaying]);

  const showPrevious = () => {
    pauseAllVideos();
    setActiveIndex((current) =>
      current === 0 ? testimonialCards.length - 1 : current - 1
    );
  };

  const showNext = () => {
    pauseAllVideos();
    setActiveIndex((current) => (current + 1) % testimonialCards.length);
  };

  return (
    <section
      className="testimonials-carousel"
      id="testimonios"
      ref={sectionRef}
      aria-labelledby="testimonials-carousel-title"
    >
      <div className="testimonials-carousel__particles" aria-hidden="true">
        {testimonialParticles.map((particle, index) => (
          <span
            data-tone={particle.tone}
            key={`${particle.x}-${particle.y}-${index}`}
            ref={(element) => {
              particleRefs.current[index] = element;
            }}
            style={
              {
                "--particle-x": `${particle.x}%`,
                "--particle-y": `${particle.y}%`,
                "--particle-size": `${particle.size}px`
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="testimonials-carousel__header">
        <p className="testimonials-carousel__eyebrow">Clientes destacados</p>
        <h2 id="testimonials-carousel-title">Testimonios de clientes</h2>
        <p>{activeTestimonial.description}</p>
        <a className="testimonials-carousel__button" href="/contacto">
          Hablemos
          <span aria-hidden="true">-&gt;</span>
        </a>
      </div>

      <div className="testimonials-carousel__stage">
        <div className="testimonials-carousel__coverflow">
          {slides.map((card, index) => (
            <article
              className="testimonial-slide"
              data-depth={card.depth}
              aria-hidden={index !== activeIndex}
              key={card.title}
            >
              <div className="testimonial-slide__media">
                {"video" in card && card.video ? (
                  <video
                    controls
                    onEnded={updateVideoState}
                    onPause={updateVideoState}
                    onPlay={() => {
                      pauseAllVideos(index);
                      setIsVideoPlaying(true);
                      setActiveIndex(index);
                    }}
                    playsInline
                    preload="metadata"
                    ref={(element) => {
                      videoRefs.current[index] = element;
                    }}
                    src={card.video}
                  />
                ) : null}
                <span>{card.title}</span>
              </div>
            </article>
          ))}
        </div>
        <div className="testimonials-carousel__controls" aria-label="Controles del carrusel de testimonios">
          <button type="button" onClick={showPrevious} aria-label="Testimonio anterior">
            <span aria-hidden="true">&lt;</span>
          </button>
          <div className="testimonials-carousel__dots">
            {testimonialCards.map((card, index) => (
              <button
                aria-label={`Mostrar ${card.title}`}
                aria-pressed={index === activeIndex}
                data-active={index === activeIndex}
                key={card.title}
                onClick={() => {
                  pauseAllVideos();
                  setActiveIndex(index);
                }}
                type="button"
              />
            ))}
          </div>
          <button type="button" onClick={showNext} aria-label="Testimonio siguiente">
            <span aria-hidden="true">&gt;</span>
          </button>
        </div>
      </div>
    </section>
  );
}
