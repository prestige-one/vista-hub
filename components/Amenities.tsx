import RevealWords from "./RevealWords";

export default function Amenities() {
  return (
    <section className="vh-amenities" id="vh-amenities" tabIndex={-1} aria-labelledby="vh-amenities-title">
      <div className="vh-amenities-inner">
        <header className="vh-amenities-heading" data-vh-reveal="80">
          <p className="vh-amenities-eyebrow">The executive privileges</p>
          <h2 id="vh-amenities-title"><RevealWords text="Work, Life" /><br /><span className="vh-title-accent"><RevealWords text="&amp; Everything In Between." /></span></h2>
          <p>Exclusive amenities curated for those who command influence and inspire progress.</p>
        </header>
        <div className="vh-motion" data-vh-reveal="150" role="region" aria-roledescription="carousel" aria-label="Vista Hub amenities" tabIndex={0}>
          <div className="vh-motion-backgrounds" aria-hidden="true">
            <div className="vh-motion-frame" data-vh-slide="mini-golf">
              <img data-vh-lazy="/amenities/mini-golf.webp" loading="lazy" decoding="async" alt="" draggable="false" />
            </div>
          </div>
          <div className="vh-motion-brand">Vista Hub<span>The amenities</span></div>
          <div className="vh-motion-bottom">
            <div className="vh-motion-title" aria-live="off">
              <p>Outdoors / Amenities</p>
              <h3>Mini-Golf</h3>
            </div>
            <div className="vh-motion-navigation">
              <button type="button" aria-label="Prev amenity" data-vh-step="-1">
                <svg aria-hidden="true" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 8H2m6-6L2 8l6 6" />
                </svg>
                Prev
              </button>
              <span className="vh-motion-progress" aria-hidden="true"><span></span></span>
              <button type="button" aria-label="Next amenity" data-vh-step="1">
                Next
                <svg aria-hidden="true" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M1 8h19m-6-6 6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
