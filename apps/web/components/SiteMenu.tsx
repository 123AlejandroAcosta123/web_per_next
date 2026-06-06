"use client";

import { useEffect, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { createPortal } from "react-dom";

const menuItems = [
  {
    label: "Inicio",
    href: "/"
  },
  {
    label: "Acerca de mi",
    href: "/acerca-de-mi"
  },
  {
    label: "Servicios",
    href: "/#servicios"
  },
  {
    label: "Proyectos realizados",
    href: "/#proyectos-realizados"
  },
  {
    label: "Testimonios",
    href: "/#testimonios"
  },
  {
    label: "Blog",
    href: "/blog"
  },
  {
    label: "Contacto",
    href: "/contacto"
  }
];

type SiteMenuProps = {
  variant?: "inline" | "floating";
};

export function SiteMenu({ variant = "inline" }: SiteMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const updateCursor = (event: MouseEvent<HTMLElement>) => {
    setCursorPosition({
      x: event.clientX,
      y: event.clientY
    });
  };

  const overlay = (
    <div
      aria-hidden={!isOpen}
      className={`site-menu-overlay${isOpen ? " is-open" : ""}`}
      data-has-hover={hoveredIndex !== null}
      data-open={isOpen}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setIsOpen(false);
        }
      }}
      onMouseMove={updateCursor}
      role="presentation"
      style={
        {
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transform: isOpen ? "translateY(0)" : "translateY(-1.3rem)"
        } as CSSProperties
      }
    >
      <button
        className="site-menu-overlay__close-label"
        onClick={() => setIsOpen(false)}
        type="button"
      >
        Close
      </button>
      <span
        className="site-menu-cursor"
        data-active={hoveredIndex !== null}
        style={
          {
            "--cursor-x": `${cursorPosition.x}px`,
            "--cursor-y": `${cursorPosition.y}px`
          } as CSSProperties
        }
      />

      <nav className="site-menu-overlay__nav" aria-label="Menu principal">
        {menuItems.map((item, index) => (
          <a
            className="site-menu-link"
            data-hovered={hoveredIndex === index}
            href={item.href}
            key={item.label}
            onClick={() => setIsOpen(false)}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            style={
              {
                "--menu-index": index,
                opacity: isOpen
                  ? hoveredIndex !== null && hoveredIndex !== index
                    ? 0.25
                    : 1
                  : 0,
                transform: isOpen
                  ? hoveredIndex === index
                    ? "translateX(10px) scale(1.03)"
                    : "translateY(0)"
                  : "translateY(2.2rem)",
                transitionDelay: `${index * 55}ms`
              } as CSSProperties
            }
            tabIndex={isOpen ? 0 : -1}
          >
            <span className="site-menu-link__orbit" aria-hidden="true">
              <i />
            </span>
            <span className="site-menu-link__text">{item.label}</span>
            <svg
              className="site-menu-link__stroke"
              viewBox="0 0 520 90"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M10 72 C 105 38, 170 61, 255 38 S 405 30, 510 18"
                pathLength="1"
              />
            </svg>
          </a>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <button
        aria-expanded={isOpen}
        aria-label={isOpen ? "Cerrar menu" : "Abrir menu"}
        className={`site-menu-button${isOpen ? " is-open" : ""}`}
        data-open={isOpen}
        data-variant={variant}
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <span className="site-menu-button__label">Menu</span>
        <span className="site-menu-button__icon" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>

      {isMounted ? createPortal(overlay, document.body) : null}
    </>
  );
}
