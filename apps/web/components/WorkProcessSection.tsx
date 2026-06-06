"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const processSteps = [
  {
    title: "Descubrimiento",
    description:
      "Nos reunimos para comprender tu negocio, tus objetivos, tu mercado y las oportunidades de crecimiento digital.",
    icon: "01"
  },
  {
    title: "Estrategia",
    description:
      "Analizo la informacion recopilada y defino la estructura, funcionalidades y enfoque que tendra el proyecto.",
    icon: "02"
  },
  {
    title: "Diseno",
    description:
      "Diseno una experiencia visual moderna enfocada en transmitir confianza, mejorar la experiencia del usuario y fortalecer tu marca.",
    icon: "03"
  },
  {
    title: "Desarrollo",
    description:
      "Transformo el diseno en una solucion funcional, rapida, adaptable y optimizada para cualquier dispositivo.",
    icon: "04"
  },
  {
    title: "Optimizacion",
    description:
      "Realizo pruebas, mejoras de rendimiento, optimizacion SEO y ajustes finales antes del lanzamiento.",
    icon: "05"
  },
  {
    title: "Lanzamiento",
    description:
      "Publicamos el proyecto y verificamos que todo funcione correctamente para garantizar una experiencia impecable.",
    icon: "06"
  },
  {
    title: "Crecimiento",
    description:
      "Continuo acompanando el proyecto mediante mejoras, posicionamiento SEO, automatizaciones y estrategias digitales.",
    icon: "07"
  }
];

export function WorkProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];

    if (!section || cards.length === 0) {
      return;
    }

    const sectionElement = section;
    const cardElements = cards;

    let cleanup = () => {};

    async function setupScrollAnimation() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        return;
      }

      const introElements = sectionElement.querySelectorAll(
        ".work-process__eyebrow, .work-process__title, .work-process__intro"
      );

      const introTween = gsap.from(introElements, {
        autoAlpha: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionElement,
          start: "top 72%"
        },
        stagger: 0.08,
        y: 34
      });

      const cardTweens = cardElements.map((card, index) =>
        gsap.from(card, {
          autoAlpha: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%"
          },
          y: 56 + index * 4
        })
      );

      const cardTriggers = cardElements.map((card, index) =>
        ScrollTrigger.create({
          trigger: card,
          start: "top 48%",
          end: "bottom 38%",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index)
        })
      );

      const progressTrigger = ScrollTrigger.create({
        trigger: sectionElement,
        start: "top 65%",
        end: "bottom 72%",
        onUpdate: (self) => setProgress(self.progress)
      });

      cleanup = () => {
        introTween.scrollTrigger?.kill();
        introTween.kill();
        cardTweens.forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
        cardTriggers.forEach((trigger) => trigger.kill());
        progressTrigger.kill();
      };
    }

    setupScrollAnimation();

    return () => cleanup();
  }, []);

  return (
    <section
      className="work-process"
      ref={sectionRef}
      aria-labelledby="work-process-title"
      style={{ "--process-progress": `${progress}` } as CSSProperties}
    >
      <div className="work-process__inner">
        <div className="work-process__header">
          <p className="work-process__eyebrow">Metodologia</p>
          <h2 className="work-process__title" id="work-process-title">
            Mi Proceso
          </h2>
          <p className="work-process__intro">
            Cada proyecto sigue una metodologia clara y estrategica disenada para
            garantizar resultados, comunicacion constante y una experiencia de
            trabajo eficiente.
          </p>
        </div>

        <div className="work-process__body">
          <div className="work-process__rail" aria-hidden="true">
            <span />
          </div>

          <div className="work-process__stack">
            {processSteps.map((step, index) => (
              <article
                className="work-process__card"
                data-active={activeIndex === index}
                key={step.title}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                style={{ "--step-offset": `${index * 0.72}rem` } as CSSProperties}
              >
                <div className="work-process__number">{step.icon}</div>
                <div className="work-process__content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                <span className="work-process__mark" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
