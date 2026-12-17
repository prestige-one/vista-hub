"use client";

import { useEffect, useRef } from "react";
import "../styles/page-controls.css";

export default function PageControls() {
  const controls = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = controls.current!;
    const header = document.querySelector(".vh-header");
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => {
      panel.toggleAttribute("data-vh-at-top", entry.isIntersecting);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  function backToTop() {
    document.querySelector<HTMLElement>(".vh-logo")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <div className="vh-page-controls" ref={controls} data-vh-at-top="">
      <button type="button" className="vh-page-top" aria-label="Back to top" title="Back to top" onClick={backToTop}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6" /></svg>
      </button>
      <button type="button" className="vh-page-cookies" aria-label="Cookie preferences" title="Cookie preferences" aria-haspopup="dialog" data-vh-panel="cookies">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 12a4 4 0 0 1-4-4 4 4 0 0 1-4-4A8 8 0 1 0 20 12Z" />
          <circle cx="8" cy="11" r=".7" /><circle cx="12" cy="15" r=".7" /><circle cx="7" cy="16" r=".7" />
        </svg>
      </button>
    </div>
  );
}
