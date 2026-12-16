import RevealWords from "./RevealWords";

export default function Standard() {
  return (
    <section className="vh-standard" id="vh-standard" aria-labelledby="vh-standard-title">
      <header className="vh-standard-intro" data-vh-reveal="80">
        <p className="vh-standard-eyebrow">The Grade A standard</p>
        <h2 id="vh-standard-title"><RevealWords text="A new standard for" /> <span className="vh-title-accent"><RevealWords text="commercial excellence." /></span></h2>
        <p>Every element of Vista Hub has been considered to elevate the working day. It is a considered commercial investment, offering the freedom of ownership and a workplace designed for long-term ambition.</p>
      </header>
      <div className="vh-standard-gallery" data-vh-reveal="120" role="group" aria-label="Vista Hub feature gallery">
        <img src="/standard/exterior.webp" width="1280" height="720" loading="lazy" decoding="async" alt="Vista Hub’s glass façade illuminated at sunset" draggable="false" aria-hidden="false" />
        <img data-vh-feature-src="/standard/lounge.webp" width="1280" height="906" loading="lazy" decoding="async" alt="Sunlit business lounge with full-height glazing and a timber ceiling" draggable="false" aria-hidden="true" />
        <img data-vh-feature-src="/standard/executive-office.webp" width="1667" height="943" loading="lazy" decoding="async" alt="Executive office with a central desk, lounge seating and floor-to-ceiling windows" draggable="false" aria-hidden="true" />
        <div className="vh-standard-progress" aria-hidden="true"><span></span></div>
      </div>
      <div className="vh-standard-features" data-vh-reveal="160">
        <div className="vh-feature">
          <h3><button type="button" aria-expanded="true" aria-controls="vh-freehold">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 28h26M6 28V9l13-5v24m0-17 7 3v14M10 12v2m5-4v2m-5 6v2m5-4v2m-5 10v-4h5v4m7-10h1m-1 5h1"/></svg>
            Freehold ownership
          </button></h3>
          <div id="vh-freehold" aria-hidden="false"><p>Own your address outright, an asset that grows with your enterprise.</p></div>
        </div>
        <div className="vh-feature">
          <h3><button type="button" aria-expanded="false" aria-controls="vh-ceilings">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 4h24M4 28h24M16 8v16m-5-11 5-5 5 5m-10 6 5 5 5-5"/></svg>
            4–5 Metre ceilings
          </button></h3>
          <div id="vh-ceilings" aria-hidden="true"><p>Generous volumes and natural light that give every idea room to breathe.</p></div>
        </div>
        <div className="vh-feature">
          <h3><button type="button" aria-expanded="false" aria-controls="vh-amenity-spaces">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 14V9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5M9 20v-3a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3v-5a3 3 0 0 0-6 0v3H9ZM7 25v3m18-3v3M16 6v9"/></svg>
            Executive amenities
          </button></h3>
          <div id="vh-amenity-spaces" aria-hidden="true"><p>Exclusive spaces to meet, host, focus and recharge, thoughtfully designed to enrich every working day.</p></div>
        </div>
      </div>
    </section>
  );
}
