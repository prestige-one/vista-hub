import "../styles/credentials.css";

export default function Credentials() {
  return (
    <div className="vh-credentials">
      <div className="vh-cred-inner">
        <div className="vh-brands" data-vh-reveal="80">
          <h3 className="vh-kick">Our Global Brands &amp; Partners</h3>
          <div className="vh-logos">
            <img src="/developer/hil-1.webp" width="743" height="350" alt="Hilton Residences Dubai Maritime City" loading="lazy" />
            <span></span>
            <img src="/developer/Fau.webp" width="708" height="350" alt="Fauchon Residences by Prestige One" loading="lazy" />
            <span></span>
            <img src="/developer/AFA-lo.webp" width="449" height="350" alt="Prestige One Developments, regional sponsor of the Argentina national team" loading="lazy" />
          </div>
        </div>
        <div className="vh-awards" data-vh-reveal="150">
          <h3 className="vh-kick">Recognised for excellence</h3>
          <div className="vh-awards-list">
            <article>
              <svg viewBox="0 0 32 36" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M9 3h14v7c0 7-3 11-7 13-4-2-7-6-7-13V3Zm14 2h6c0 9-3 12-8 12M9 5H3c0 9 3 12 8 12m5 6v9m-7 1h14"/></svg>
              <div>
                <h4>Arabian Property Awards</h4>
                <p>Best Branded Residence in Dubai &middot; 2026&ndash;2027</p>
              </div>
            </article>
            <article>
              <svg viewBox="0 0 32 36" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M9 3h14v7c0 7-3 11-7 13-4-2-7-6-7-13V3Zm14 2h6c0 9-3 12-8 12M9 5H3c0 9 3 12 8 12m5 6v9m-7 1h14"/></svg>
              <div>
                <h4>Luxury Lifestyle Awards</h4>
                <p>Best Luxury Residential Developer &middot; 2026</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
