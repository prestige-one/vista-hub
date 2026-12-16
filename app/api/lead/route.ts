import { countries } from "../../../lib/countries";
import { interests, normalisePhone, roles } from "../../../lib/enquiry";

const unavailable = "We could not send your enquiry. Please try again or call 800 PRESTIGE.";
function failure(status: number, error = unavailable) {
  return Response.json({ success: false, error }, { status });
}

export async function POST(request: Request) {
  const { headers } = request;
  if (headers.get("sec-fetch-site") === "cross-site") return failure(403);
  if (!headers.get("content-type")?.startsWith("application/json")) return failure(415);
  if (Number(headers.get("content-length")) > 8192) return failure(413);
  const fields = await request.json().catch(() => null);
  const field = (key: string): string => typeof fields?.[key] === "string" ? fields[key].trim() : "";
  const name = field("name"), email = field("email"), raw = field("phone");
  const country = countries.find(row => row[0] === field("phone_country"));
  const phone = country && normalisePhone(raw, country[2]);
  const interest = field("interest"), role = field("role");
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      !country || !phone || raw.length > 25 || !interests.includes(interest) || !roles.includes(role)) {
    return failure(400, "Please check your details and try again.");
  }

  const endpoint = process.env.VISTA_HUB_LEAD_WEBHOOK_URL;
  if (!endpoint) return failure(503);
  let source = new URL("/", request.url);
  const referrer = headers.get("referer");
  if (referrer && URL.canParse(referrer)) {
    const page = new URL(referrer);
    if (/^https?:$/.test(page.protocol) && page.host === headers.get("host")) {
      source = new URL("/", page.origin);
      for (const [key, value] of page.searchParams) {
        if (/^(utm_\w+|gclid|fbclid)$/i.test(key)) source.searchParams.set(key, value.slice(0, 256));
      }
    }
  }
  const payload = {
    name, email, phone, country: country[0], calling_code: country[2],
    source: source.href, project_interest: "Vista Hub", form_source: "priority_access",
    interest, role, created_at: new Date().toISOString(),
    message: [
      "Request: Priority access request",
      "I would like to request priority access to Vista Hub.",
      "Interested in: " + interest,
      "I am a: " + role
    ].join("\n")
  };
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "127.0.0.1")) return failure(503);
    const token = process.env.VISTA_HUB_LEAD_TOKEN;
    const result = await fetch(url, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
      body: JSON.stringify(payload)
    });
    if (!result.ok) return failure(502);
    if (result.headers.get("content-type")?.includes("application/json") && result.status !== 204) {
      const data = await result.json();
      if (data?.success === false || data?.error) return failure(502);
    }
    return Response.json({ success: true });
  } catch {
    return failure(502);
  }
}
