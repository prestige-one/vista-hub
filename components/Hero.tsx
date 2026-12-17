import MobileMenu from "./MobileMenu";

function NavigationLinks() {
  return (
    <>
      <a href="#vh-location">Location</a>
      <button type="button" data-vh-panel="offices" aria-haspopup="dialog">Offices</button>
      <a href="#vh-amenities">Amenities</a>
    </>
  );
}

export default function Hero() {
  return (
    <section className="vh-hero" aria-label="Vista Hub" id="vh-home">
      <div className="vh-view" aria-hidden="true">
        <div className="vh-scene">
          <div className="vh-photo">
            <img src="/hero/vista-hub.webp" alt="" width="2000" height="1082" fetchPriority="high" decoding="async" />
          </div>
          <div className="vh-sky">
            <div className="vh-depth"><div className="vh-title">VISTA HUB</div></div>
          </div>
        </div>
      </div>
      <header className="vh-header">
        <a className="vh-logo" href="#vh-home">Vista Hub</a>
        <nav className="vh-nav" aria-label="Main navigation"><NavigationLinks /></nav>
        <button type="button" className="vh-contact" data-vh-panel="contact" aria-haspopup="dialog">
          Contact
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 13 13 3M3 3H13V13"/>
          </svg>
        </button>
        <a className="vh-header-whatsapp" href="https://wa.me/971523412936" target="_blank" rel="noopener noreferrer" aria-label="Contact us on WhatsApp">
          <img src="/hero/whatsapp.svg" alt="" width="26" height="26" />
        </a>
        <MobileMenu><NavigationLinks /></MobileMenu>
      </header>
      <dl className="vh-stats">
        <div><dt>Commercial units</dt><dd data-vh-value="49">49</dd></div>
        <div><dt>Ceiling heights</dt><dd>4-5 m</dd></div>
        <div><dt>Business &amp; lifestyle amenities</dt><dd><span data-vh-value="20">20</span>+</dd></div>
        <div><dt>Premium retail spaces</dt><dd data-vh-value="9">9</dd></div>
      </dl>
      <div className="vh-message">
        <h1><span><span>Grade A</span></span> <span><span>offices for</span></span> <span><span>those who</span></span> <span><span>lead</span></span></h1>
      </div>
      <div className="vh-actions">
        <a className="vh-enquire" href="#vh-enquiry">Enquire now</a>
        <p>Freehold offices in Majan, Dubai, by Prestige One Developments in collaboration with Drake &amp; Scull International.</p>
      </div>
    </section>
  );
}
