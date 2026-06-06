"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const services = [
  {
    title: "Landing page",
    description:
      "Paginas enfocadas en conversion para campanas, lanzamientos o servicios puntuales.",
    includes: ["Copy comercial", "Formulario", "WhatsApp", "SEO base"]
  },
  {
    title: "Pagina informativa",
    description:
      "Sitios claros para presentar tu marca, servicios, equipo y canales de contacto.",
    includes: ["Arquitectura web", "Secciones clave", "Responsive", "Velocidad"]
  },
  {
    title: "Ecommerce",
    description:
      "Tiendas digitales preparadas para vender, organizar productos y recibir pedidos.",
    includes: ["Catalogo", "Carrito", "Pagos", "Gestion de pedidos"]
  },
  {
    title: "Reservaciones",
    description:
      "Experiencias para negocios que necesitan agenda, disponibilidad y confirmaciones.",
    includes: ["Calendario", "Flujo de reserva", "Confirmaciones", "Panel simple"]
  },
  {
    title: "Anuncios",
    description:
      "Piezas y paginas conectadas a campanas para medir trafico, leads y conversiones.",
    includes: ["Creatividades", "Landing", "Tracking", "Optimizacion"]
  },
  {
    title: "Desarrollo a la medida",
    description:
      "Soluciones personalizadas para procesos, cotizadores, integraciones o sistemas internos.",
    includes: ["Cotizadores", "Integraciones", "Automatizacion", "Paneles"]
  }
];

export function ServicesAccordion() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isMobileInteraction, setIsMobileInteraction] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 760px)");
    const updateInteractionMode = () => {
      setIsMobileInteraction(mediaQuery.matches);
      setActiveIndex(null);
    };

    updateInteractionMode();
    mediaQuery.addEventListener("change", updateInteractionMode);

    return () => mediaQuery.removeEventListener("change", updateInteractionMode);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.18
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="services-accordion"
      id="servicios"
      data-visible={isVisible}
      ref={sectionRef}
      aria-labelledby="services-title"
    >
      <div className="services-accordion__intro">
        <p>Servicios</p>
        <h2 id="services-title">
          Creo experiencias digitales claras, rapidas y listas para crecer.
        </h2>
      </div>

      <div className="services-accordion__list">
        {services.map((service, index) => {
          const isActive = activeIndex === index;
          const serviceNumber = String(index + 1).padStart(2, "0");

          return (
            <article
              className="services-accordion__item"
              data-active={isActive}
              key={service.title}
              onBlur={(event) => {
                if (
                  !isMobileInteraction &&
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  setActiveIndex(null);
                }
              }}
              onFocus={() => {
                if (!isMobileInteraction) {
                  setActiveIndex(index);
                }
              }}
              onMouseEnter={() => {
                if (!isMobileInteraction) {
                  setActiveIndex(index);
                }
              }}
              onMouseLeave={() => {
                if (!isMobileInteraction) {
                  setActiveIndex(null);
                }
              }}
              style={{ "--item-index": index } as CSSProperties}
            >
              <button
                aria-expanded={isActive}
                className="services-accordion__trigger"
                onClick={() => {
                  if (isMobileInteraction) {
                    setActiveIndex(isActive ? null : index);
                  }
                }}
                type="button"
              >
                <span>{serviceNumber}</span>
                <strong>{service.title}</strong>
                <i aria-hidden="true" />
              </button>

              <div className="services-accordion__panel" aria-hidden={!isActive}>
                <div className="services-accordion__pixel-field" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>

                <p>{service.description}</p>
                <div className="services-accordion__tags" aria-label="Incluye">
                  {service.includes.map((include) => (
                    <span key={include}>{include}</span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
