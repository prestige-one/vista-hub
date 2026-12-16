"use client";

import { useEffect, useRef, useState } from "react";

const panels = {
  partnership: {
    title: "Two legacies. One vision.",
    body: <p className="vh-partner-story">The development vision of Prestige One Developments meets the engineering heritage of Drake &amp; Scull International. A shared commitment to architectural distinction, quality and enduring value.</p>
  },
  offices: {
    title: "Offices",
    body: <>
      <p>Vista Hub offers 49 commercial units in Majan, Dubai. The Grade A offices feature freehold ownership, 4–5 metre ceilings and private balconies.</p>
      <a className="vh-enquire" href="#vh-enquiry">Enquire now</a>
    </>
  },
  contact: {
    title: "Enquire now",
    body: <>
      <p>Speak with the Prestige One team about Grade A offices at Vista Hub in Majan, Dubai.</p>
      <a className="vh-enquire" href="tel:80077378443">Call 800 PRESTIGE</a>
    </>
  },
  menu: {
    title: "Menu",
    body: <nav className="vh-mobile-nav" aria-label="Vista Hub">
      <a href="#vh-location">Location</a>
      <button type="button" data-vh-panel="offices">Offices</button>
      <a href="#vh-amenities">Amenities</a>
      <button type="button" data-vh-panel="contact">Contact</button>
    </nav>
  }
};

export default function Dialogs() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<keyof typeof panels | null>(null);

  useEffect(() => {
    function handleTrigger(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const key = event.target.closest<HTMLElement>("[data-vh-panel]")?.dataset.vhPanel;
      if (key && Object.hasOwn(panels, key)) setActive(key as keyof typeof panels);
    }
    document.addEventListener("click", handleTrigger);
    return () => document.removeEventListener("click", handleTrigger);
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node || !active) return;
    if (!node.open) node.showModal();
    node.scrollTop = 0;
    node.querySelector("button")?.focus({ preventScroll: true });
  }, [active]);

  return (
    <dialog ref={dialog} className="vh-dialog" aria-labelledby="vh-dialog-title"
      onClose={() => setActive(null)}
      onClick={event => {
        const node = event.currentTarget;
        if ((event.target as Element).closest('a[href^="#"]')) node.close();
        if (event.target !== node) return;
        const rect = node.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) node.close();
      }}>
      <form method="dialog"><button className="vh-close" aria-label="Close">×</button></form>
      <h2 id="vh-dialog-title">{active && panels[active].title}</h2>
      <div className="vh-dialog-content">{active && panels[active].body}</div>
    </dialog>
  );
}
