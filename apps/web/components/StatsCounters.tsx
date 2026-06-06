"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  {
    label: "Paginas web desarrolladas",
    value: 300,
    suffix: "+"
  },
  {
    label: "Anios de experiencia",
    value: 4,
    suffix: "+"
  },
  {
    label: "Paises trabajados",
    value: 6,
    suffix: ""
  }
];

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

export function StatsCounters() {
  const sectionRef = useRef<HTMLElement>(null);
  const [counts, setCounts] = useState(() => stats.map(() => 0));

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setCounts(stats.map((stat) => stat.value));
      return;
    }

    let frameId = 0;
    let hasAnimated = false;

    const startAnimation = () => {
      const duration = 2000;
      const start = performance.now();

      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const easedProgress = easeOutCubic(progress);

        setCounts(
          stats.map((stat) => Math.round(stat.value * easedProgress))
        );

        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        }
      };

      frameId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          section.classList.add("stats-section--visible");
          startAnimation();
          observer.disconnect();
        }
      },
      {
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.2
      }
    );

    observer.observe(section);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  return (
    <section
      className="stats-section"
      ref={sectionRef}
      aria-labelledby="stats-section-title"
    >
      <div className="stats-section__inner">
        <div className="stats-section__grid">
          {stats.map((stat, index) => (
            <article className="stats-card" key={stat.label}>
              <p
                className="stats-card__number"
                aria-label={`${stat.value}${stat.suffix}`}
              >
                <span>{counts[index]}</span>
                {stat.suffix}
              </p>
              <h3>{stat.label}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
