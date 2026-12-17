import { useState, type FormEvent } from "react";
import { defaults, readPreferences, savePreferences } from "../lib/cookie-consent";

const categories = [
  { key: "necessary", title: "Necessary", description: "Essential website functions, security and this consent choice. These cannot be switched off here. Your preferences are stored in this browser for up to 180 days." },
  { key: "analytics", title: "Analytics", description: "Helps us understand visits and improve the website. Optional analytics scripts and cookies only load when you allow this category." },
  { key: "marketing", title: "Marketing", description: "Allows optional advertising services to measure campaigns and deliver more relevant content." },
  { key: "external", title: "External content", description: "Allows optional embedded maps and other external services. These providers may receive your IP address and use their own cookies or storage." }
] as const;

export default function CookiePreferences() {
  const [preferences, setPreferences] = useState(readPreferences);
  const [failed, setFailed] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const value = action === "decline" ? defaults :
      action === "accept" ? { analytics: true, marketing: true, external: true } : preferences;
    if (savePreferences(value)) event.currentTarget.closest("dialog")?.close();
    else setFailed(true);
  }

  return (
    <>
      <p className="vh-cookie-eyebrow">Prestige One</p>
      <h2 id="vh-dialog-title">Cookie preferences</h2>
      <p className="vh-cookie-intro">Choose what you&rsquo;re comfortable sharing. Optional services stay off until you allow them. You can change your choices any time using the cookie settings icon.</p>
      <a className="vh-cookie-policy" href="https://prestigeone.ae/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy policy</a>
      <form onSubmit={submit}>
        {categories.map(({ key, title, description }) => (
          <div className="vh-cookie-category" key={key}>
            <details>
              <summary>{title}</summary>
              <p id={"vh-cookie-" + key}>{description}</p>
            </details>
            {key === "necessary" ? <span className="vh-cookie-required">Always active</span> : (
              <label className="vh-cookie-switch">
                <input type="checkbox" role="switch" aria-label={title + " cookies"} aria-describedby={"vh-cookie-" + key}
                  checked={preferences[key]} onChange={event => setPreferences({ ...preferences, [key]: event.target.checked })} />
                <span aria-hidden="true" />
              </label>
            )}
          </div>
        ))}
        <p className="vh-cookie-note">Your choices apply to optional services on this website.</p>
        {failed && <p role="alert">Your browser could not save these settings. Please allow cookies and try again.</p>}
        <div className="vh-cookie-actions">
          <button type="submit" value="decline">Decline optional</button>
          <button type="submit" value="accept">Accept all</button>
          <button type="submit" value="save">Save preferences</button>
        </div>
      </form>
    </>
  );
}
