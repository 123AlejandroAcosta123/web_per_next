"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";

const headline = "Empieza tu asesoria GRATIS!";

const contactItems = [
  {
    label: "Correo",
    value: "hola@alejandroacosta.co",
    href: "mailto:hola@alejandroacosta.co"
  },
  {
    label: "Telefono",
    value: "+57 300 000 0000",
    href: "tel:+573000000000"
  },
  {
    label: "Ciudad",
    value: "Colombia / Remoto",
    href: "#contact-form"
  },
  {
    label: "Redes",
    value: "Instagram / LinkedIn",
    href: "#contact-form"
  }
];

const projectTypes = [
  "Landing page",
  "Pagina informativa",
  "Ecommerce",
  "Reservaciones",
  "Anuncios",
  "Desarrollo a la medida"
];

const budgetRanges = [
  "Menos de $1.000 USD",
  "$1.000 - $3.000 USD",
  "$3.000 - $6.000 USD",
  "$6.000+ USD",
  "Necesito orientacion"
];

export function ContactExperience() {
  const rootRef = useRef<HTMLElement | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isCursorActive, setIsCursorActive] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cleanup = () => {};

    const setupAnimations = async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        gsap.from(".contact-hero__letter", {
          yPercent: 105,
          opacity: 0,
          rotate: 3,
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.018
        });

        gsap.from(
          [
            ".contact-hero__eyebrow",
            ".contact-hero__copy",
            ".contact-hero__cta",
            ".contact-availability",
            ".contact-hero__scroll"
          ],
          {
            y: 28,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.09,
            delay: 0.22
          }
        );

        gsap.utils.toArray<HTMLElement>("[data-contact-reveal]").forEach((element) => {
          gsap.fromTo(
            element,
            {
              y: 42,
              opacity: 0
            },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              immediateRender: false,
              scrollTrigger: {
                trigger: element,
                start: "top 82%",
                toggleActions: "play none none reverse"
              }
            }
          );
        });

        gsap.fromTo(
          ".contact-info__item",
          {
            x: -28,
            opacity: 0
          },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
            stagger: 0.08,
            immediateRender: false,
            scrollTrigger: {
              trigger: ".contact-info__list",
              start: "top 88%",
              toggleActions: "play none none reverse"
            }
          }
        );

        gsap.fromTo(
          ".contact-form__field",
          {
            y: 26,
            opacity: 0
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
            stagger: 0.055,
            immediateRender: false,
            scrollTrigger: {
              trigger: ".contact-form",
              start: "top 84%",
              toggleActions: "play none none reverse"
            }
          }
        );

      }, rootRef);

      cleanup = () => context.revert();
    };

    setupAnimations();

    return () => cleanup();
  }, []);

  const updateCursor = (event: MouseEvent<HTMLElement>) => {
    setCursorPosition({
      x: event.clientX,
      y: event.clientY
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main
      className="contact-page"
      onMouseMove={updateCursor}
      ref={rootRef}
      style={
        {
          "--contact-cursor-x": `${cursorPosition.x}px`,
          "--contact-cursor-y": `${cursorPosition.y}px`
        } as CSSProperties
      }
    >
      <span
        className="contact-cursor"
        data-active={isCursorActive}
        aria-hidden="true"
      />

      <section className="contact-hero" aria-labelledby="contact-hero-title">
        <div className="contact-hero__inner">
          <p className="contact-hero__eyebrow">Contacto / Nuevas ideas</p>
          <h1 className="contact-hero__title" id="contact-hero-title" aria-label={headline}>
            {headline.split(" ").map((word, wordIndex) => (
              <span className="contact-hero__word" aria-hidden="true" key={`${word}-${wordIndex}`}>
                {word.split("").map((character, characterIndex) => (
                  <span
                    className="contact-hero__letter-wrap"
                    key={`${word}-${character}-${characterIndex}`}
                  >
                    <span className="contact-hero__letter">{character}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="contact-hero__copy">
            Estoy disponible para colaborar en proyectos de diseno, desarrollo web y
            experiencias digitales que generen impacto.
          </p>
          <a
            className="contact-hero__cta"
            href="#contact-form"
            onMouseEnter={() => setIsCursorActive(true)}
            onMouseLeave={() => setIsCursorActive(false)}
          >
            <span>Hablemos de tu proyecto</span>
            <i aria-hidden="true">-&gt;</i>
          </a>
        </div>

        <div className="contact-availability" data-contact-reveal>
          <span className="contact-availability__dot" aria-hidden="true" />
          <span>Disponible para nuevos proyectos</span>
        </div>

        <a className="contact-hero__scroll" href="#contact-form" aria-label="Ir al formulario">
          <span />
        </a>
      </section>

      <section className="contact-panel" id="contact-form" aria-label="Informacion de contacto">
        <div className="contact-panel__inner">
          <aside className="contact-info" data-contact-reveal>
            <p className="contact-info__eyebrow">Inicia la conversacion</p>
            <h2>Cuéntame qué quieres construir.</h2>
            <p>
              El primer mensaje no tiene que estar perfecto. Puede ser una idea,
              una necesidad, una referencia visual o una meta comercial que quieras
              convertir en una experiencia digital.
            </p>

            <div className="contact-info__list">
              {contactItems.map((item) => (
                <a
                  className="contact-info__item"
                  href={item.href}
                  key={item.label}
                  onMouseEnter={() => setIsCursorActive(true)}
                  onMouseLeave={() => setIsCursorActive(false)}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                  <svg viewBox="0 0 220 28" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 22 C 45 6, 83 23, 124 12 S 184 6, 217 17" pathLength="1" />
                  </svg>
                </a>
              ))}
            </div>
          </aside>

          <form className="contact-form" onSubmit={handleSubmit} data-contact-reveal>
            <div className="contact-form__field">
              <input id="name" name="name" placeholder=" " required type="text" />
              <label htmlFor="name">Nombre</label>
            </div>
            <div className="contact-form__field">
              <input id="email" name="email" placeholder=" " required type="email" />
              <label htmlFor="email">Correo electronico</label>
            </div>
            <div className="contact-form__field">
              <input id="company" name="company" placeholder=" " type="text" />
              <label htmlFor="company">Empresa</label>
            </div>
            <div className="contact-form__field">
              <select id="projectType" name="projectType" required defaultValue="">
                <option value="" disabled>
                  Selecciona una opcion
                </option>
                {projectTypes.map((type) => (
                  <option value={type} key={type}>
                    {type}
                  </option>
                ))}
              </select>
              <label htmlFor="projectType">Tipo de proyecto</label>
            </div>
            <div className="contact-form__field">
              <select id="budget" name="budget" required defaultValue="">
                <option value="" disabled>
                  Selecciona un rango
                </option>
                {budgetRanges.map((range) => (
                  <option value={range} key={range}>
                    {range}
                  </option>
                ))}
              </select>
              <label htmlFor="budget">Presupuesto maximo</label>
            </div>
            <div className="contact-form__field contact-form__field--message">
              <textarea id="message" name="message" placeholder=" " required rows={5} />
              <label htmlFor="message">Mensaje</label>
            </div>

            <button
              className="contact-form__button"
              type="submit"
              onMouseEnter={() => setIsCursorActive(true)}
              onMouseLeave={() => setIsCursorActive(false)}
            >
              <span>Iniciar conversación</span>
              <i aria-hidden="true">-&gt;</i>
            </button>

            <p className="contact-form__status" aria-live="polite">
              {submitted
                ? "Mensaje preparado. Conecta este formulario a tu proveedor de correo para recibir solicitudes reales."
                : "Respuesta estimada en menos de 24 horas habiles."}
            </p>
          </form>
        </div>
      </section>

    </main>
  );
}
