"use client";

import { useEffect, useRef } from "react";
import { AboutStorySection } from "./AboutStorySection";

export function HomeAboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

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
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (prefersReducedMotion) {
          return;
        }

        gsap.fromTo(
          ".about-story__eyebrow, .about-story h2, .about-story__copy, .about-story__list li, .about-story__button",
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
            stagger: 0.06,
            y: 0
          }
        );

        gsap.fromTo(
          ".about-story__image-target",
          {
            autoAlpha: 0,
            scale: 0.96,
            y: 42
          },
          {
            autoAlpha: 1,
            duration: 1.05,
            ease: "power3.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionElement,
              start: "top 68%",
              toggleActions: "play none none reverse"
            },
            scale: 1,
            y: 0
          },
        );

        gsap.to(".about-story__image-content", {
          ease: "none",
          scrollTrigger: {
            trigger: sectionElement,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7
          },
          yPercent: -5
        });
      }, sectionElement);

      cleanup = () => context.revert();
    }

    setupAnimation();

    return () => cleanup();
  }, []);

  return (
    <div className="home-about-story">
      <AboutStorySection sectionRef={sectionRef} titleId="home-about-story-title" />
    </div>
  );
}
