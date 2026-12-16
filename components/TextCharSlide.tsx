"use client";

import { useEffect, useRef, useState } from "react";
import "../styles/text-char-slide.css";

export default function TextCharSlide({ highlight, rest }: { highlight: string; rest: string }) {
  const root = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"idle" | "sliding" | "complete">("idle");
  const text = highlight + rest;

  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-vh-visible", entry.isIntersecting);
      if (entry.intersectionRatio >= .3) {
        setPhase(previous => previous === "idle" ? "sliding" : previous);
      }
    }, { threshold: [0, .3] });
    element.setAttribute("data-vh-ready", "");
    observer.observe(element);
    const finish = () => { if (reduced.matches) setPhase("complete"); };
    reduced.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      element.removeAttribute("data-vh-ready");
      reduced.removeEventListener("change", finish);
    };
  }, []);

  // Keep the normal text for SSR, reduced motion and after the one-time reveal.
  return (
    <em ref={root} className="vh-char-slide" data-vh-phase={phase}>
      {phase !== "sliding" ? (
        <><span className="vh-text-shimmer">{highlight}</span>{rest}</>
      ) : Array.from(text.matchAll(/[^ ]+| +/g), match => {
        const [word] = match;
        if (word.startsWith(" ")) return word;
        return (
          <span className="vh-char-word" key={match.index}>
            {Array.from(word, (char, i) => {
              const offset = match.index + i;
              return (
                <span key={i} style={{ animationDelay: (offset / text.length) * 650 + "ms" }}
                  onAnimationEnd={offset === text.length - 1 ? () => setPhase("complete") : undefined}>
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </em>
  );
}
