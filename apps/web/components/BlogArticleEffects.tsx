"use client";

import { useEffect } from "react";

export function BlogArticleEffects() {
  useEffect(() => {
    let cleanup = () => {};

    async function setup() {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        gsap.fromTo(
          ".blog-article-hero__word, .blog-article-hero__meta, .blog-article-hero__excerpt",
          { autoAlpha: 0, y: 44 },
          {
            autoAlpha: 1,
            duration: 1,
            ease: "power3.out",
            stagger: 0.06,
            y: 0
          }
        );

        gsap.to(".blog-article-hero__media img", {
          ease: "none",
          scale: 1.08,
          scrollTrigger: {
            end: "bottom top",
            scrub: true,
            start: "top top",
            trigger: ".blog-article-hero"
          }
        });

        gsap.fromTo(
          ".blog-article__content > *, .blog-comments, .blog-article__related, .blog-article__cta",
          { autoAlpha: 0, y: 46 },
          {
            autoAlpha: 1,
            duration: 0.85,
            ease: "power3.out",
            stagger: 0.08,
            y: 0,
            scrollTrigger: {
              start: "top 82%",
              trigger: ".blog-article__content"
            }
          }
        );
      });

      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        document.documentElement.style.setProperty(
          "--blog-reading-progress",
          `${Math.min(1, Math.max(0, progress)) * 100}%`
        );
      };

      updateProgress();
      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress);

      cleanup = () => {
        context.revert();
        window.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
      };
    }

    setup();

    return () => cleanup();
  }, []);

  return <span className="blog-reading-progress" aria-hidden="true" />;
}
