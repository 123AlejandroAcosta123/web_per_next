"use client";

import { useEffect } from "react";

export function PageScrollAnimations() {
  useEffect(() => {
    let cleanup = () => {};
    const shouldResetHomeScroll =
      window.location.pathname === "/" && window.location.hash.length === 0;

    if (shouldResetHomeScroll) {
      window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    }

    async function setupAnimations() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const resetHomeAnimatedElements = () => {
        if (window.location.pathname !== "/" || window.location.hash.length > 0) {
          return;
        }

        window.scrollTo({ left: 0, top: 0, behavior: "instant" });
        gsap.set(
          [
            ".hero-banner__intro",
            ".hero-banner__summary",
            ".hero-banner__name",
            ".hero-banner__badge",
            ".home-about-story .about-story__eyebrow",
            ".home-about-story .about-story h2",
            ".home-about-story .about-story__copy",
            ".home-about-story .about-story__list li",
            ".home-about-story .about-story__button",
            ".home-about-story .about-story__image-target",
            ".latest-news__eyebrow",
            ".latest-news h2",
            ".latest-news__intro",
            ".latest-news__all",
            ".latest-news-card"
          ],
          {
            clearProps: "opacity,visibility,transform,filter"
          }
        );
        ScrollTrigger.refresh();
      };

      window.addEventListener("pageshow", resetHomeAnimatedElements);

      const context = gsap.context(() => {
        if (shouldResetHomeScroll) {
          resetHomeAnimatedElements();
        }

        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (prefersReducedMotion) {
          return;
        }

        const clamp = (value: number, min: number, max: number) =>
          Math.min(Math.max(value, min), max);

        const smoothViewportFade = (selector: string) => {
          gsap.utils.toArray<HTMLElement>(selector).forEach((block) => {
            const setOpacity = gsap.quickTo(block, "opacity", {
              duration: 0.28,
              ease: "power2.out"
            });
            const setY = gsap.quickTo(block, "y", {
              duration: 0.28,
              ease: "power2.out"
            });

            const updateBlock = () => {
              const viewportHeight = window.innerHeight;
              const { top } = block.getBoundingClientRect();
              const enterStart = viewportHeight;
              const enterEnd = viewportHeight * 0.74;
              const exitStart = viewportHeight * 0.12;
              const exitEnd = viewportHeight * -0.12;

              let opacity = 1;
              let y = 0;

              if (top > enterEnd) {
                const progress = 1 - clamp(
                  (top - enterEnd) / (enterStart - enterEnd),
                  0,
                  1
                );
                opacity = progress;
                y = (1 - progress) * 34;
              } else if (top < exitStart) {
                const progress = clamp(
                  (exitStart - top) / (exitStart - exitEnd),
                  0,
                  1
                );
                opacity = 1 - progress;
                y = -34 * progress;
              }

              setOpacity(opacity);
              setY(y);
            };

            ScrollTrigger.create({
              trigger: block,
              start: "top bottom",
              end: "top -20%",
              onUpdate: updateBlock,
              onRefresh: updateBlock
            });

            updateBlock();
          });
        };

        const reversibleTextSelectors = [
          ".stats-section__description",
          ".stats-section__title",
          ".stats-card__number",
          ".stats-card h3",
          ".testimonials-carousel__header"
        ];

        reversibleTextSelectors.forEach(smoothViewportFade);

        gsap.fromTo(
          ".hero-banner__intro",
          { opacity: 1, x: 0, y: 0 },
          {
            opacity: 0,
            x: -42,
            y: -54,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: ".hero-banner",
              start: "top -16%",
              end: "top -50%",
              scrub: 0.75
            }
          }
        );

        gsap.fromTo(
          ".hero-banner__summary",
          { opacity: 1, x: 0, y: 0 },
          {
            opacity: 0,
            x: 42,
            y: -38,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: ".hero-banner",
              start: "top -20%",
              end: "top -50%",
              scrub: 0.75
            }
          }
        );

        gsap.fromTo(
          ".hero-banner__name",
          { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
          {
            opacity: 0,
            y: -96,
            scale: 0.97,
            filter: "blur(10px)",
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: ".hero-banner",
              start: "top -60%",
              end: "top -80%",
              scrub: 0.9
            }
          }
        );

        gsap.fromTo(
          ".hero-banner__badge",
          { opacity: 1, y: 0 },
          {
            opacity: 0,
            y: -22,
            ease: "power2.inOut",
            stagger: 0.04,
            scrollTrigger: {
              trigger: ".hero-banner",
              start: "top -70%",
              end: "top -98%",
              scrub: 0.8
            }
          }
        );

        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".hero-banner",
              start: "top top",
              end: "bottom top",
              scrub: 0.8
            }
          })
          .to(
            "[data-hero-parallax-portrait]",
            {
              yPercent: 13,
              scale: 1.06,
              ease: "none"
            },
            0
          )
          .to(
            "[data-hero-parallax-shade]",
            {
              yPercent: 5,
              opacity: 0.88,
              ease: "none"
            },
            0
          );

        gsap.from(".stats-section__inner", {
          y: 78,
          ease: "none",
          scrollTrigger: {
            trigger: ".stats-section",
            start: "top bottom",
            end: "top 42%",
            scrub: 0.7
          }
        });
      });

      cleanup = () => {
        window.removeEventListener("pageshow", resetHomeAnimatedElements);
        context.revert();
      };
    }

    setupAnimations();

    return () => cleanup();
  }, []);

  return null;
}
