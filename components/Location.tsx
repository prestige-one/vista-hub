import RevealWords from "./RevealWords";
import destinations from "../lib/destinations.json";

export default function Location() {
  return (
    <section className="vh-explorer" id="vh-location" tabIndex={-1} aria-labelledby="vh-location-title">
      <div className="vh-map" data-vh-reveal="fade" role="region" tabIndex={0} aria-label="Dubai road map. Drag or use arrow keys to pan. Select a destination to draw its route.">
        <div className="vh-world" aria-hidden="true">
          <img loading="lazy" decoding="async" data-vh-src="/location/dubai-map.webp" width="3840" height="3200" alt="" />
          <img loading="lazy" decoding="async" className="vh-detail" data-vh-src="/location/majan-map.webp" width="2560" height="2560" alt="" />
          <svg className="vh-paths" aria-hidden="true">
            <path id="vh-road" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="vh-markers"></div>
        <div className="vh-traveller"></div>
        <div className="vh-origin"><span>Vista Hub</span></div>
        <div className="vh-arrival" aria-hidden="true">
          <h3></h3>
          <div className="vh-numbers">
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l4 2"/></svg><b className="vh-min"></b> min</span>
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H18a3 3 0 1 0 0-6H6a3 3 0 1 1 0-6h10.5"/></svg><b className="vh-km"></b> km</span>
          </div>
        </div>
        <div className="vh-map-tools">
          <button type="button" className="vh-overview">All locations</button>
          <button type="button" className="vh-tilt" aria-label="Switch to 2D top view">2D</button>
        </div>
        <span className="vh-drag-note" aria-hidden="true">✥ &nbsp; Drag to explore</span>
        <span className="vh-north" aria-label="North">N</span>
        <details className="vh-credits" open>
          <summary aria-label="Map credits">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" aria-hidden="true">
              <g className="vh-credits-info">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 11v6M12 7v.3" />
              </g>
              <path className="vh-credits-close" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </summary>
          <a href="https://openfreemap.org/">OpenFreeMap</a> ·{" "}
          <a href="https://openmaptiles.org/">© OpenMapTiles</a> ·{" "}
          <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> ·{" "}
          <a href="https://project-osrm.org/">OSRM</a> ·{" "}
          <a href="/location/photos/credits.html" target="_blank" rel="noopener">Photos</a>
        </details>
      </div>
      <div className="vh-route-panel" data-vh-reveal="100">
        <div className="vh-route-copy">
          <p className="vh-kicker">From Vista Hub · Majan</p>
          <h2 id="vh-location-title"><RevealWords text="Well connected." /><br /><span className="vh-title-accent"><RevealWords text="In every direction." /></span></h2>
          <nav className="vh-stops" aria-label="Choose destination">
            {destinations.map(stop => (
              <button key={stop.icon} type="button" aria-pressed="false">
                <img data-vh-src={`/location/icons/${stop.icon}.webp`} loading="lazy" alt="" />
                <span>{stop.name}</span>
                <span className="vh-distance">{stop.km.toFixed(1)} km</span>
                <strong>{stop.minutes} min</strong>
              </button>
            ))}
          </nav>
        </div>
        <footer className="vh-route-footer">
          <button className="vh-playback" type="button" aria-label="Pause animation">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeOpacity=".35"/>
              <circle className="vh-timer" cx="20" cy="20" r="18" fill="none" stroke="#80ddff" strokeWidth="1.5" pathLength="1" transform="rotate(-90 20 20)"/>
              <path fill="currentColor" className="vh-pause-icon" d="M15 14h3.5v12H15zM21.5 14H25v12h-3.5z"/>
              <path fill="currentColor" className="vh-play-icon" d="M16 13l11 7-11 7z"/>
            </svg>
          </button>
          <small>Approximate drive times.<br />Subject to traffic.</small>
        </footer>
      </div>
    </section>
  );
}
