"use client";

import { useEffect } from "react";
import { initSectionReveals } from "../motion/section-reveal";
import { initHero } from "../motion/hero";

type Initializer = (root: HTMLElement, signal: AbortSignal) => void;
type Section = [string, () => Promise<{ default: Initializer }>];

const sections: Section[] = [
  [".vh-standard", () => import("../motion/standard")],
  [".vh-explorer", () => import("../motion/routes")],
  [".vh-motion", () => import("../motion/morph-gallery")]
];

// Keep the static page server-rendered. Only mount below-fold controllers near the viewport.
export default function Interactions() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    initSectionReveals(signal);
    const hero = document.querySelector<HTMLElement>(".vh-hero");
    if (hero) initHero(hero, signal);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        if (element instanceof HTMLImageElement) {
          element.loading = "eager";
          element.src = element.dataset.vhLazy!;
          continue;
        }
        const section = sections.find(([selector]) => element.matches(selector));
        if (section) void section[1]().then(module => {
          if (!signal.aborted) module.default(element, signal);
        });
      }
    }, { rootMargin: "480px 0px" });
    for (const [selector] of sections) {
      const element = document.querySelector(selector);
      if (element) observer.observe(element);
    }
    document.querySelectorAll("img[data-vh-lazy]").forEach(image => observer.observe(image));
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);
  return null;
}
