import RevealWords from "./RevealWords";
import EnquiryForm from "./EnquiryForm";
import Credentials from "./Credentials";

export default function Developer() {
  return (
    <section className="vh-dev" aria-labelledby="vh-dev-title">
      <div className="vh-dev-main">
        <div className="vh-bio" data-vh-reveal="80" id="vh-developer">
          <div className="vh-kick">The developer</div>
          <h2 id="vh-dev-title"><RevealWords text="Prestige One Developments" /></h2>
          <div className="vh-profile">
            <p>Prestige One Developments is a Dubai-based real estate developer creating residential and commercial spaces shaped around how people live, work, and experience the city.</p>
            <p>Backed by a group business legacy spanning more than 58 years, our approach brings together local market experience, considered design and a long-term vision for Dubai.</p>
          </div>
          <dl className="vh-figures" data-vh-count="">
            <div><dt aria-label="20 Years"><span data-vh-value="20">20</span> <small>Years</small></dt><dd>Dubai real estate<br />experience</dd></div>
            <div><dt aria-label="30+"><span data-vh-value="30">30</span>+</dt><dd>Projects in<br />development</dd></div>
            <div><dt aria-label="6,000+"><span data-vh-value="6000">6,000</span>+</dt><dd>Residential &amp;<br />commercial units</dd></div>
            <div><dt aria-label="21+"><span data-vh-value="21">21</span>+</dt><dd>Destinations<br />worldwide</dd></div>
          </dl>
          <div className="vh-story">
            <p>With more than 20 years of experience across Dubai and international real estate markets, founder and CEO <strong>Dr. Ajmal Saifi</strong> leads Prestige One with a focus on thoughtful design and quality execution.</p>
            <p>His approach combines the right location, considered spaces and a clear understanding of everyday life. Under his leadership, Prestige One continues to grow with a commitment to lasting value and places people can trust.</p>
          </div>
        </div>
        <EnquiryForm />
      </div>
      <Credentials />
    </section>
  );
}
