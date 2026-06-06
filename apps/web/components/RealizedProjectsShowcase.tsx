"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const realizedProjects = [
  {
    company: "Remo",
    category: "Pagina informativa + cotizador",
    image: "/Remo-construye.png",
    imageLabel: "Remo construye",
    testimonial:
      "Pagina web para mostrar los diferentes servicios qde la empresa, con un cotizador para que los clientes puedan tener una idea del costo de los servicios.",
    client: "Juan gil.",
    role: "Co-fundador",
    website: "https://moconstruye.com",
    services: ["Desarrollo Web", "Cotizador", "UI/UX"]
  },
  {
    company: "Xplosion",
    category: "Desarrollo web / ecommerce",
    image: "/Xplosion-colombia.png",
    imageLabel: "Xplosion Colombia",
    testimonial:
      "Desarrollo de pagina web tipo ecommerce o tienda virtual, esta empresa ofrece una forma de tomar cócteles de una manera diferente.",
    client: "Alejandro Rojas.",
    role: "CEO y fundador",
    website: "https://xplosioncolombia.com/",
    services: ["UI/UX", "Pagina Web", "Tienda Virtual"]
  },
  {
    company: "DjGroup",
    category: "Listing / anuncios ",
    image: "/djgroup-project.png",
    imageLabel: "DJ Construction & Real Estate",
    testimonial:
      "El desarrollo de4l sitio web se realizo para mostrar las diferentes propiedades que la empresa ofrecen con funcionalidades de un filtrado avanzado ",
    client: "Cristina Lorag",
    role: "Foundadora",
    website: "https://djgroup.es/",
    services: ["Pagina  web", "SEO", "UI/UX"]
  },
  {
    company: "Notario latino",
    category: "Aseoría legal",
    image: "/Notario-latino.png",
    imageLabel: "Notariolatino.com",
    testimonial:
      "Desarrollo de pagina web para una empresa de asesoría legal, con un diseño moderno y funcional.",
    client: "Pedro Gonzales.",
    role: "CEO y Fundador",
    website: "https://notariolatino.com",
    services: ["UX/UI", "Desarrollo Web", "SEO"]
  },
  {
    company: "Vestrip",
    category: "Reservaciones",
    image: "/vestrip.png",
    imageLabel: "vestrip.com",
    testimonial:
      "Desarrollo de página web para empresa de hospedaje, optimizada para reservas online",
    role: "Fundador",
    client: "William Garzon.",
    website: "https://vestrip.com/",
    services: ["Reservaciones", "Pagina Web", "UI/UX"]
  },
  {
    company: "Luma Agency",
    category: "Creative Partner",
    imageLabel: "Sistema visual",
    testimonial:
      "La colaboracion fue fluida, con criterio visual y entregas listas para presentar a clientes exigentes.",
    client: "Sofia T.",
    role: "Account Director",
    website: "https://example.com",
    services: ["UI/UX", "Diseno Web", "Consultoria"]
  }
];

const projectParticles = Array.from({ length: 72 }, (_, index) => {
  const x = (index * 37 + 9) % 100;
  const y = (index * 53 + 13) % 100;
  const size = index % 7 === 0 ? 6 : index % 4 === 0 ? 4 : 3;
  const tones = ["wine", "paper", "gray"] as const;
  const tone = tones[index % tones.length];

  return { x, y, size, tone };
});

export function RealizedProjectsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const particleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [activePosition, setActivePosition] = useState(0);
  const activeIndex = Math.min(
    Math.max(Math.round(activePosition), 0),
    realizedProjects.length - 1
  );
  const activeProject = realizedProjects[activeIndex];
  const currentProjectNumber = String(activeIndex + 1).padStart(2, "0");
  const totalProjects = String(realizedProjects.length).padStart(2, "0");

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const scopedSection = section;
    let cleanup = () => {};

    async function setupScroll() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        return;
      }

      const context = gsap.context(() => {
        const particles = particleRefs.current.filter(Boolean) as HTMLSpanElement[];
        const trigger = ScrollTrigger.create({
          trigger: scopedSection,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
          onUpdate: (self) => {
            setActivePosition(self.progress * (realizedProjects.length - 1));
          }
        });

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
          trigger.kill();
          context.revert();
        };
      }, scopedSection);
    }

    setupScroll();

    return () => cleanup();
  }, []);

  return (
    <section
      className="realized-projects"
      id="proyectos-realizados"
      ref={sectionRef}
      style={{ "--project-count": realizedProjects.length } as CSSProperties}
      aria-labelledby="realized-projects-title"
    >
      <div className="realized-projects__sticky">
        <div className="realized-projects__particles" aria-hidden="true">
          {projectParticles.map((particle, index) => (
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

        <div className="realized-projects__rail" aria-hidden="true">
          <span className="realized-projects__rail-current">
            {currentProjectNumber}
          </span>
          <span className="realized-projects__rail-line" />
          <span className="realized-projects__rail-total">{totalProjects}</span>
        </div>

        <div className="realized-projects__inner">
          <div className="realized-projects__left">
            <p className="realized-projects__eyebrow">Proyectos realizados</p>
            <h2 id="realized-projects-title">
              Empresas que han confiado en nosotros
            </h2>
            <div className="realized-projects__wheel" aria-label="Listado de empresas">
              {realizedProjects.map((project, index) => {
                const offset = index - activePosition;
                const distance = Math.min(Math.abs(offset), 3);

                return (
                  <button
                    className="realized-projects__company"
                    data-active={index === activeIndex}
                    key={project.company}
                    onClick={() => setActivePosition(index)}
                    style={
                      {
                        "--wheel-offset": offset,
                        "--wheel-distance": distance
                      } as CSSProperties
                    }
                    type="button"
                  >
                    {project.company}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="realized-projects__right" key={activeProject.company}>
            <div className="project-media" data-category={activeProject.category}>
              {"image" in activeProject && activeProject.image ? (
                <Image
                  src={activeProject.image}
                  alt={`Captura del proyecto ${activeProject.company}`}
                  fill
                  sizes="(max-width: 760px) 100vw, 60vw"
                />
              ) : null}
              <span>{activeProject.imageLabel}</span>
            </div>

            <div className="realized-projects__content">
              <div className="realized-projects__testimonial">
                <blockquote>{activeProject.testimonial}</blockquote>
                <p>
                  {activeProject.client}
                  {activeProject.role ? <span>{activeProject.role}</span> : null}
                </p>
              </div>

              <div className="realized-projects__meta">
                <p>{activeProject.category}</p>
                <h3>{activeProject.company}</h3>
                <div className="realized-projects__services">
                  {activeProject.services.map((service) => (
                    <span key={service}>{service}</span>
                  ))}
                </div>
                <a href={activeProject.website} target="_blank" rel="noreferrer">
                  Ver Proyecto
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
