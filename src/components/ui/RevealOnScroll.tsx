"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type RevealState = "idle" | "hidden" | "visible";

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article";
}

/**
 * Scroll reveal leve (transform + opacity). SSR renderiza visível ("idle");
 * só esconde elementos abaixo da dobra e garante revelação com IntersectionObserver
 * + fallback de scroll, nunca deixando nada preso em opacity: 0.
 */
export function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  as = "div",
}: RevealOnScrollProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<RevealState>("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initialTop = el.getBoundingClientRect().top;
    if (reduce || initialTop < window.innerHeight * 0.96) {
      setState("visible");
      return;
    }

    setState("hidden");
    let done = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (done) return;
      done = true;
      setState("visible");
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 1.02) reveal();
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) reveal();
        },
        { threshold: 0.14, rootMargin: "0px 0px -4% 0px" }
      );
      observer.observe(el);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      done = true;
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const style = {
    "--reveal-delay": `${delay}ms`,
  } as CSSProperties;

  const props = {
    ref: ref as never,
    className: `reveal-item ${className}`.trim(),
    "data-reveal": state === "idle" ? undefined : state,
    style,
  };

  if (as === "section") return <section {...props}>{children}</section>;
  if (as === "article") return <article {...props}>{children}</article>;
  return <div {...props}>{children}</div>;
}
