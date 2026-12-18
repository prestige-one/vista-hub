"use client";

import { useEffect, useRef, useState } from "react";
import RevealWords from "./RevealWords";
import "../styles/office-gallery.css";

const rooms = [
  { file: "private-office", title: "The Private Office", alt: "Sunlit private office with a seating area overlooking the park" },
  { file: "interior-1", title: "The Work Lounge", alt: "Window-side workstations and lounge seating beneath a timber ceiling at dusk" },
  { file: "boardroom", title: "The Boardroom", alt: "Glass-walled meeting room with a conference table and display" },
  { file: "executive-office", title: "The Executive Office", alt: "Executive desk and lounge chairs overlooking the Dubai skyline at night" },
  { file: "reception-lounge", title: "The Reception Lounge", alt: "Two armchairs and a marble table beside a sunlit panelled wall" },
  { file: "open-plan-office", title: "The Open-Plan Office", alt: "Sunlit office with shared desks, monitors and illuminated shelving" }
].map(room => ({ ...room, src: "/interiors/" + room.file + ".webp" }));

function GridIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      {[2, 12].map(x => [2, 12].map(y => <rect key={x + "-" + y} x={x} y={y} width="6" height="6" rx=".8" />))}
    </svg>
  );
}

type View = number | "all";

function PhotoViewer({ initial, onClose }: { initial: View; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const start = useRef<number | null>(null);
  const [view, setView] = useState<View>(initial);
  const photo = view === "all" ? null : rooms[view];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function switchView(next: View) {
    close.current?.focus({ preventScroll: true });
    setView(next);
  }

  function step(direction: number) {
    setView(current => current === "all" ? current : (current + direction + rooms.length) % rooms.length);
  }

  return (
    <dialog className="vh-office-viewer" aria-label="Office interiors" ref={dialog} onClose={onClose}
      onKeyDown={event => {
        if (!photo || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className="vh-office-bar">
        {photo ? (
          <button type="button" className="vh-office-grid-link" onClick={() => switchView("all")}>
            <GridIcon /> All photos
          </button>
        ) : <strong>Office interiors</strong>}
        <button type="button" className="vh-office-icon" ref={close} aria-label="Close gallery" onClick={() => dialog.current?.close()}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m5 5 14 14M19 5 5 19"/>
          </svg>
        </button>
      </div>
      {photo && view !== "all" ? (
        <div className="vh-office-detail">
          <img src={photo.src} alt={photo.alt} draggable={false}
            onTouchStart={event => { start.current = event.touches.length === 1 ? event.touches[0].clientX : null; }}
            onTouchEnd={event => {
              if (start.current === null) return;
              const delta = start.current - event.changedTouches[0].clientX;
              if (Math.abs(delta) > 50) step(Math.sign(delta));
              start.current = null;
            }} />
          <div className="vh-office-toolbar">
            <div aria-live="polite" aria-atomic="true">
              <strong>{photo.title}</strong>
              <span>{view + 1} / {rooms.length}</span>
            </div>
            {[-1, 1].map(direction => (
              <button key={direction} type="button" className="vh-office-icon" onClick={() => step(direction)}
                aria-label={direction < 0 ? "Previous photo" : "Next photo"}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d={direction < 0 ? "M21 12H3m7-7-7 7 7 7" : "M3 12h18m-7-7 7 7-7 7"} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="vh-office-sheet">
          {rooms.map((room, i) => (
            <button key={room.src} type="button" onClick={() => switchView(i)}>
              <img src={room.src} alt="" decoding="async" />
              {room.title}
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}

export default function OfficeGallery() {
  const [view, setView] = useState<View | null>(null);
  return (
    <section className="vh-interiors" id="interiors" aria-labelledby="vh-interiors-title">
      <div className="vh-office-inner">
        <header data-vh-reveal="80">
          <p>Grade A Corporate Offices</p>
          <h2 id="vh-interiors-title">
            <RevealWords text="Lead with" /> <span className="vh-title-accent"><RevealWords text="ambition" /></span>
          </h2>
        </header>
        <button type="button" className="vh-office-all" data-vh-reveal="100" aria-haspopup="dialog" onClick={() => setView("all")}>
          <GridIcon /> View Gallery
        </button>
        <div className="vh-office-gallery" data-vh-reveal="160">
          {rooms.slice(0, 4).map((room, i) => (
            <button className="vh-room" type="button" key={room.src} aria-haspopup="dialog" onClick={() => setView(i)}>
              <img data-vh-lazy={room.src} loading="lazy" decoding="async" alt="" />
              <span className="vh-room-name">{room.title}</span>
              {i === 0 && <>
                <span className="vh-room-caption">A refined setting to lead with confidence</span>
                <span className="vh-room-expand">
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6m0 6 6.5-6.5"/>
                  </svg>
                </span>
              </>}
            </button>
          ))}
        </div>
      </div>
      {view !== null && <PhotoViewer initial={view} onClose={() => setView(null)} />}
    </section>
  );
}
