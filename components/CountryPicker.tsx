"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { countries } from "../lib/countries";
import "../styles/country-picker.css";

type Country = (typeof countries)[number];

function flagPath(code: string) {
  return `/developer/flags/${code.toLowerCase()}.svg`;
}

function normalise(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

const aliases: Record<string, string> = { AE: "uae", GB: "uk", US: "usa", TR: "turkey" };

function CountryMenu({ selected, onPick, close }: {
  selected: Country;
  onPick: (country: Country) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(countries.indexOf(selected));
  const filter = normalise(query);
  const matches = filter ? countries.filter(([code, name, dial]) =>
    normalise(name).includes(filter) || code.toLowerCase() === filter ||
    aliases[code] === filter || dial.slice(1).startsWith(filter.replace(/^\+/, ""))
  ) : countries;
  const current = matches[active];

  useLayoutEffect(() => {
    const panel = dialog.current!;
    const trigger = panel.previousElementSibling!;
    panel.showModal();

    // The dialog escapes the form's clipped edges. Keep the list above the phone keyboard.
    const viewport = window.visualViewport;
    function place() {
      const anchor = trigger.getBoundingClientRect();
      const height = viewport?.height ?? innerHeight;
      const top = viewport?.offsetTop ?? 0;
      const width = panel.offsetWidth;
      const mobile = innerWidth < 700;
      panel.style.maxHeight = Math.max(100, height - 24) + "px";
      const left = mobile ? (innerWidth - width) / 2 : Math.min(anchor.left, innerWidth - width - 12);
      const below = anchor.bottom + 7;
      const menuHeight = Math.min(350, height - 24);
      const above = anchor.top - menuHeight - 7;
      const bottom = top + height - menuHeight - 12;
      const y = mobile ? (top + bottom + 12) / 2 : below <= bottom ? below : above;
      panel.style.left = Math.max(12, left) + "px";
      panel.style.top = Math.max(top + 12, Math.min(y, bottom)) + "px";
    }
    place();
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "center", behavior: "instant" });
    window.addEventListener("resize", place);
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    return () => {
      window.removeEventListener("resize", place);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
    };
  }, []);

  useLayoutEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [active, query]);

  // The browser's default image preload distance spans dozens of rows.
  // Keep the whole list searchable and fetch flags a few rows ahead.
  useLayoutEffect(() => {
    const root = list.current!;
    const flags = root.querySelectorAll<HTMLImageElement>("img[data-vh-flag]:not([src])");
    const load = (img: HTMLImageElement) => { img.src = img.dataset.vhFlag!; };
    if (!("IntersectionObserver" in window)) {
      flags.forEach(load);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        load(target as HTMLImageElement);
      }
    }, { root, rootMargin: "132px 0px" });
    flags.forEach(flag => observer.observe(flag));
    return () => observer.disconnect();
  }, [query]);

  function choose(row: Country) {
    onPick(row);
    dialog.current?.close();
  }

  return (
    <dialog className="vh-country-menu" data-vh-filtered={filter ? "true" : undefined} ref={dialog} aria-label="Choose a country" onClose={close}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="vh-country-search">
        <input role="combobox" aria-label="Search country or dial code" placeholder="Search country or dial code"
          autoComplete="off" spellCheck={false} value={query} aria-controls="vh-country-options" aria-expanded="true"
          aria-autocomplete="list" aria-activedescendant={current ? "vh-country-" + current[0] : undefined}
          onChange={event => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (current) choose(current);
            }
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              if (matches.length) setActive((active + step + matches.length) % matches.length);
            }
          }} />
        <button type="button" aria-label="Close country list" onClick={() => dialog.current?.close()}>&times;</button>
      </div>
      <div className="vh-country-options" id="vh-country-options" ref={list} role="listbox" aria-label="Countries">
        {matches.map((row, index) => (
          <div role="option" id={"vh-country-" + row[0]} key={row[0]} aria-selected={row === selected}
            data-vh-active={index === active || undefined} onClick={() => choose(row)}>
            <img data-vh-flag={flagPath(row[0])} alt="" width="23" height="15" />
            <span>{row[1]}</span><span>{row[2]}</span>
          </div>
        ))}
      </div>
      {!matches.length && <div className="vh-country-empty" role="status">No matching countries</div>}
    </dialog>
  );
}

export default function CountryPicker({ selected, onPick }: { selected: Country; onPick: (row: Country) => void }) {
  const [open, setOpen] = useState(false);
  const [code, name, dial] = selected;
  return (
    <>
      <button type="button" className="vh-control vh-dial" aria-label={`Country calling code, ${name} ${dial}`}
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <img src={flagPath(code)} alt="" width="23" height="15" loading="lazy" /><span>{dial}</span>
      </button>
      {open && <CountryMenu selected={selected} onPick={onPick} close={() => setOpen(false)} />}
      <input type="hidden" name="phone_country" value={code} />
      <input type="hidden" name="phone_dial_code" value={dial} />
    </>
  );
}
