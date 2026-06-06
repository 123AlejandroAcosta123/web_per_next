import Image from "next/image";
import type { RefObject } from "react";

const focusPoints = [
  "Diseno visual",
  "Desarrollo web",
  "SEO tecnico",
  "Estrategia digital"
];

type AboutStorySectionProps = {
  sectionRef?: RefObject<HTMLElement | null>;
  imageTargetRef?: RefObject<HTMLDivElement | null>;
  imageContentRef?: RefObject<HTMLDivElement | null>;
  titleId?: string;
};

export function AboutStorySection({
  sectionRef,
  imageTargetRef,
  imageContentRef,
  titleId = "about-story-title"
}: AboutStorySectionProps) {
  return (
    <section className="about-story" ref={sectionRef} aria-labelledby={titleId}>
      <div className="about-story__inner">
        <div className="about-story__content">
          <p className="about-story__eyebrow">Sobre mi</p>
          <h2 id={titleId}>
            Construyo experiencias digitales con criterio visual y base tecnica.
          </h2>
          <p className="about-story__copy">
            Soy Alejandro Acosta, creativo digital enfocado en web, marca y
            posicionamiento. Ayudo a empresas y emprendedores a transformar una
            idea en una presencia digital clara, rapida y preparada para crecer.
          </p>
          <p className="about-story__copy">
            Mi enfoque une direccion visual, desarrollo frontend, estructura SEO
            y pensamiento estrategico. La meta es que cada proyecto se vea
            premium, funcione estable y tenga una intencion comercial real.
          </p>
          <ul className="about-story__list" aria-label="Enfoques de trabajo">
            {focusPoints.map((focus) => (
              <li key={focus}>{focus}</li>
            ))}
          </ul>
          <a className="about-story__button" href="/contacto">
            Empezar un proyecto
            <span aria-hidden="true">-&gt;</span>
          </a>
        </div>

        <div className="about-story__visual">
          <div className="about-story__image-target" ref={imageTargetRef}>
            <div className="about-story__image-content" ref={imageContentRef}>
              <Image
                alt="Retrato de Alejandro Acosta"
                fill
                sizes="(max-width: 760px) 88vw, 36vw"
                src="/about-portrait-hoodie.png"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
