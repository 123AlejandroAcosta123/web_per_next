"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AboutStorySection } from "./AboutStorySection";

export function AboutMeExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const heroSlotImageRef = useRef<HTMLDivElement>(null);
  const floatingImageRef = useRef<HTMLDivElement>(null);
  const storySectionRef = useRef<HTMLElement>(null);
  const storyImageRef = useRef<HTMLDivElement>(null);
  const storyImageContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const heroSlot = heroSlotRef.current;
    const heroSlotImage = heroSlotImageRef.current;
    const floatingImage = floatingImageRef.current;
    const storySection = storySectionRef.current;
    const storyImage = storyImageRef.current;
    const storyImageContent = storyImageContentRef.current;

    if (
      !root ||
      !heroSlot ||
      !heroSlotImage ||
      !floatingImage ||
      !storySection ||
      !storyImage ||
      !storyImageContent
    ) {
      return;
    }

    const rootElement = root;
    const heroSlotElement = heroSlot;
    const heroSlotImageElement = heroSlotImage;
    const floatingImageElement = floatingImage;
    const storySectionElement = storySection;
    const storyImageElement = storyImage;
    const storyImageContentElement = storyImageContent;

    let cleanup = () => {};

    async function setupAnimation() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set(floatingImageElement, { autoAlpha: 0 });
        gsap.set(heroSlotImageElement, { autoAlpha: 1 });
        gsap.set(storyImageContentElement, { autoAlpha: 1 });
        return;
      }

      const getElementBox = (element: HTMLElement) => {
        const rootBounds = rootElement.getBoundingClientRect();
        const elementBounds = element.getBoundingClientRect();

        return {
          height: elementBounds.height,
          width: elementBounds.width,
          x: elementBounds.left - rootBounds.left,
          y: elementBounds.top - rootBounds.top
        };
      };

      const setFloatingFromHero = () => {
        const heroBounds = getElementBox(heroSlotElement);

        gsap.set(floatingImageElement, {
          autoAlpha: 1,
          borderRadius: "1.4rem",
          height: heroBounds.height,
          width: heroBounds.width,
          x: heroBounds.x,
          y: heroBounds.y
        });
      };

      setFloatingFromHero();
      gsap.set(heroSlotImageElement, { autoAlpha: 0 });
      gsap.set(storyImageContentElement, { autoAlpha: 0 });

      const heroIntro = rootElement.querySelectorAll(
        ".about-hero__eyebrow, .about-hero__title span, .about-hero__note, .about-hero__link"
      );
      const storyCopy = rootElement.querySelectorAll(
        ".about-story__eyebrow, .about-story h2, .about-story__copy, .about-story__list li"
      );
      const storyButton = rootElement.querySelector(".about-story__button");

      gsap.from(heroIntro, {
        autoAlpha: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.08,
        y: 34
      });

      gsap.from(storyCopy, {
        autoAlpha: 0,
        ease: "power3.out",
        scrollTrigger: {
          trigger: storySectionElement,
          start: "top 72%"
        },
        stagger: 0.08,
        y: 38
      });

      if (storyButton) {
        gsap.from(storyButton, {
          autoAlpha: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: storySectionElement,
            start: "top 68%"
          },
          y: 8
        });
      }

      const travelTween = gsap.fromTo(
        floatingImageElement,
        {
          height: () => getElementBox(heroSlotElement).height,
          width: () => getElementBox(heroSlotElement).width,
          x: () => getElementBox(heroSlotElement).x,
          y: () => getElementBox(heroSlotElement).y
        },
        {
          borderRadius: "1.15rem",
          ease: "none",
          height: () => getElementBox(storyImageElement).height,
          width: () => getElementBox(storyImageElement).width,
          x: () => getElementBox(storyImageElement).x,
          y: () => getElementBox(storyImageElement).y,
          scrollTrigger: {
            trigger: storySectionElement,
            end: () =>
              window.matchMedia("(max-width: 760px)").matches
                ? "top top+=96"
                : "bottom bottom",
            invalidateOnRefresh: true,
            scrub: true,
            start: "top bottom",
            onRefresh: setFloatingFromHero,
            onUpdate: (self) => {
              const progress = self.progress;
              const targetOpacity = progress > 0.985 ? (progress - 0.985) / 0.015 : 0;
              const floatingOpacity =
                progress > 0.985 ? 1 - (progress - 0.985) / 0.015 : 1;

              gsap.set(heroSlotImageElement, {
                autoAlpha: 0
              });
              gsap.set(storyImageContentElement, {
                autoAlpha: Math.min(1, targetOpacity)
              });
              gsap.set(floatingImageElement, {
                autoAlpha: Math.max(0, floatingOpacity)
              });
            }
          }
        }
      );

      const parallaxTween = gsap.to(".about-hero__image-card", {
        ease: "none",
        scrollTrigger: {
          trigger: rootElement,
          scrub: true,
          start: "top top",
          end: "bottom top"
        },
        yPercent: -12
      });

      const refreshHandler = () => setFloatingFromHero();
      window.addEventListener("resize", refreshHandler);

      cleanup = () => {
        window.removeEventListener("resize", refreshHandler);
        travelTween.scrollTrigger?.kill();
        travelTween.kill();
        parallaxTween.scrollTrigger?.kill();
        parallaxTween.kill();
      };
    }

    setupAnimation();

    return () => cleanup();
  }, []);

  return (
    <div className="about-page" ref={rootRef}>
      <div className="about-floating-portrait" ref={floatingImageRef} aria-hidden="true">
        <Image
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 72vw, 30vw"
          src="/about-portrait-hoodie.png"
        />
      </div>

      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero__composition" aria-hidden="true">
          <div className="about-hero__image-card about-hero__image-card--left">
            <Image
              alt=""
              fill
              priority
              sizes="(max-width: 760px) 32vw, 14vw"
              src="/alejandro-hero.png"
            />
          </div>
          <div className="about-hero__image-card about-hero__image-card--right">
            <Image
              alt=""
              fill
              priority
              sizes="(max-width: 760px) 36vw, 15vw"
              src="/hero-creative-director.png"
            />
          </div>
          <div className="about-hero__main-slot" ref={heroSlotRef}>
            <div className="about-hero__main-image" ref={heroSlotImageRef}>
              <Image
                alt=""
                fill
                priority
                sizes="(max-width: 760px) 72vw, 30vw"
                src="/about-portrait-hoodie.png"
              />
            </div>
          </div>
        </div>

        <div className="about-hero__content">
          <p className="about-hero__eyebrow">Marca personal / desarrollo digital</p>
          <h1 className="about-hero__title" id="about-hero-title">
            <span>Acerca</span>
            <span>de mi</span>
          </h1>
          <p className="about-hero__note">
            Diseno, desarrollo y estrategia para marcas que quieren verse mejor,
            cargar mas rapido y convertir con una presencia digital solida.
          </p>
          <a className="about-hero__link" href="/contacto">
            Hablemos
            <span aria-hidden="true">-&gt;</span>
          </a>
        </div>
      </section>

      <AboutStorySection
        sectionRef={storySectionRef}
        imageTargetRef={storyImageRef}
        imageContentRef={storyImageContentRef}
      />
    </div>
  );
}
