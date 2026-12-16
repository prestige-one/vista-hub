"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export default function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside, { signal });
    document.addEventListener("focusin", closeOutside, { signal });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") dismiss();
    }, { signal });
    // Close when the header switches to desktop navigation.
    const resize = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) setOpen(false);
    });
    resize.observe(menu.current!);
    return () => {
      controller.abort();
      resize.disconnect();
    };
  }, [open]);

  return (
    <div ref={menu} className="vh-mobile-menu">
      <button type="button" className="vh-menu" ref={trigger} aria-label="Menu"
        aria-expanded={open} aria-controls="vh-mobile-nav" onClick={() => setOpen(!open)}>
        <svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M3 6h20" />
          <path d="M3 13h20" />
          <path d="M3 20h20" />
        </svg>
      </button>
      <nav className="vh-mobile-nav" id="vh-mobile-nav" aria-label="Main navigation" inert={!open}
        onClick={event => {
          if ((event.target as Element).closest("a, button")) dismiss();
        }}>
        {children}
        <button type="button" data-vh-panel="contact" aria-haspopup="dialog">Contact</button>
      </nav>
    </div>
  );
}
