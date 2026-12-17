const preferenceName = "vh_cookie_preferences";
const lifetime = 180 * 86400;
export const defaults = { analytics: false, marketing: false, external: false };
export type Preferences = typeof defaults;

export function readPreferences(): Preferences {
  try {
    const entry = document.cookie.split("; ").find(item => item.startsWith(preferenceName + "="));
    if (!entry) return defaults;
    const saved = JSON.parse(decodeURIComponent(entry.slice(preferenceName.length + 1)));
    if (saved.version === 1 && Number.isFinite(saved.expires) && saved.expires > Date.now()) {
      return {
        analytics: saved.analytics === true,
        marketing: saved.marketing === true,
        external: saved.external === true
      };
    }
  } catch {
    // Disabled cookies and unreadable values leave all optional categories off.
  }
  return defaults;
}

export function savePreferences(value: Preferences) {
  try {
    const expires = Date.now() + lifetime * 1000;
    const data = encodeURIComponent(JSON.stringify({ version: 1, ...value, expires }));
    const entry = preferenceName + "=" + data;
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = entry + "; Max-Age=" + lifetime + "; Path=/; SameSite=Lax" + secure;
    if (!document.cookie.split("; ").includes(entry)) return false;
  } catch {
    return false;
  }
  window.dispatchEvent(new CustomEvent("vh-cookie-consent-change", { detail: value }));
  return true;
}
