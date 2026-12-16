import TextCharSlide from "./TextCharSlide";

const intro = "The world\u2019s most influential enterprises understand the power of presence.";
const highlight = "Vista\u00a0Hub";
const rest = " is where that presence finds its address.";

export default function Partners() {
  return (
    <section className="vh-intro vh-partners" id="vh-partners" aria-label="About Vista Hub">
      <h2 data-vh-reveal="80" aria-label={intro + " " + highlight + rest}>
        {intro} <TextCharSlide highlight={highlight} rest={rest} />
      </h2>
      <p className="vh-intro-copy" data-vh-reveal="140">A remarkable business address is an extension of identity: a statement of confidence, an expression of progress and a foundation for everything that follows.</p>
      <button type="button" className="vh-partner-open" data-vh-reveal="190" data-vh-panel="partnership" aria-haspopup="dialog">
        Two legacies. One vision.
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
          <path d="M3 13 13 3M3 3H13V13"/>
        </svg>
      </button>
      <div className="vh-duo" data-vh-reveal="220">
        <div>
          <img src="/hero/prestige-one.png" width="275" height="56" alt="Prestige One Developments" loading="lazy" />
        </div>
        <span aria-hidden="true">×</span>
        <div>
          <img src="/hero/drake-scull.webp" width="500" height="269" alt="Drake &amp; Scull International" loading="lazy" />
        </div>
      </div>
      <div className="vh-horizon">
        <img data-vh-lazy="/partners/dubai-skyline.webp" width="1500" height="701" alt="" loading="lazy" decoding="async" />
      </div>
    </section>
  );
}
