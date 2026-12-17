"use client";

import { useEffect, useRef, useState } from "react";
import CookiePreferences from "./CookiePreferences";
import EnquiryForm from "./EnquiryForm";

const panels = {
  partnership: {
    title: "Two legacies. One vision.",
    body: <p className="vh-partner-story">The development vision of Prestige One Developments meets the engineering heritage of Drake &amp; Scull International. A shared commitment to architectural distinction, quality and enduring value.</p>
  },
  offices: {
    title: "Offices",
    body: <>
      <p>Vista Hub offers 49 commercial units in Majan, Dubai. The Grade A offices feature freehold ownership, 4-5 metre ceilings and private balconies.</p>
      <a className="vh-enquire" href="#vh-enquiry">Enquire now</a>
    </>
  },
  cookies: { title: null, body: <CookiePreferences /> },
  contact: { title: null, body: <EnquiryForm modal /> }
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

  const panel = active && panels[active];
  const contact = active === "contact";
  const variant = contact ? " vh-contact-modal" : active === "cookies" ? " vh-cookie-dialog" : "";
  return (
    <dialog ref={dialog} className={"vh-dialog" + variant}
      aria-labelledby={contact ? "vh-contact-enquiry-title" : "vh-dialog-title"}
      onClose={event => {
        if (event.target === event.currentTarget) setActive(null);
      }}
      onClick={event => {
        const node = event.currentTarget;
        if ((event.target as Element).closest('a[href^="#"]')) node.close();
        if (event.target !== node) return;
        const rect = node.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) node.close();
      }}>
      <button type="button" className="vh-close" aria-label="Close" onClick={() => dialog.current?.close()}>&times;</button>
      {panel?.title && <h2 id="vh-dialog-title">{panel.title}</h2>}
      <div className="vh-dialog-content">{panel?.body}</div>
    </dialog>
  );
}
