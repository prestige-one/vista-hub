"use client";

import { useRef, useState, type FormEvent } from "react";
import CountryPicker from "./CountryPicker";
import { countries } from "../lib/countries";
import { normalisePhone, interests, roles } from "../lib/enquiry";

const defaultCountry = countries.find(([code]) => code === "AE")!;

export default function EnquiryForm({ modal = false }: { modal?: boolean }) {
  const formId = modal ? "vh-contact-enquiry" : "enquiry";
  const phoneId = modal ? "vh-contact-phone" : "vh-phone";
  const Heading = modal ? "h3" : "h2";
  const titleId = modal ? "vh-contact-enquiry-title" : "vh-enquiry-title";
  const [country, setCountry] = useState(defaultCountry);
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const submitting = useRef(false);
  const phoneField = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const phone = form.elements.namedItem("phone") as HTMLInputElement;
    if (!normalisePhone(phone.value, country[2])) {
      phone.setCustomValidity("Enter a valid phone number, including the correct country code.");
      phone.reportValidity();
      return;
    }
    submitting.current = true;
    setState("sending");
    setStatus("Sending your enquiry…");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(18000)
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        setStatus(result.error || "Please check your details and try again.");
        setState("idle");
        submitting.current = false;
        return;
      }
      form.reset();
      setCountry(defaultCountry);
      setState("sent");
      setStatus("Thank you. Your enquiry has been received. Our team will be in touch.");
    } catch {
      setStatus("We could not send your enquiry. Please try again or call 800 PRESTIGE.");
      setState("idle");
      submitting.current = false;
    }
  }

  return (
    <form className="vh-form" data-vh-reveal={modal ? undefined : "150"} id={formId} action="/api/lead" method="post" onSubmit={submit} aria-busy={state === "sending"} aria-labelledby={titleId} tabIndex={-1}>
      <Heading id={titleId}>Express your interest</Heading>
      <p>Premium Grade A Corporate offices in Majan, Dubai.</p>
      <div className="vh-fields">
        <label>Full name
          <input className="vh-control" name="name" autoComplete="name" required maxLength={100} pattern=".*\S.*" />
        </label>
        <label>Email address
          <input className="vh-control" name="email" type="email" autoComplete="email" required maxLength={254} pattern=".+@.+\..+" />
        </label>
        <div className="vh-wide">
          <label htmlFor={phoneId}>Phone number <b aria-hidden="true">*</b></label>
          <div className="vh-pair">
            <CountryPicker selected={country} onPick={row => {
              setCountry(row);
              phoneField.current?.setCustomValidity("");
            }} />
            <input ref={phoneField} className="vh-control" id={phoneId} name="phone" type="tel" onInput={event => event.currentTarget.setCustomValidity("")} autoComplete="tel-national" required minLength={7} maxLength={25} />
          </div>
        </div>
        <label>I'm interested in
          <select className="vh-control" name="interest">
            {interests.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>I am a
          <select className="vh-control" name="role">
            {roles.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className="vh-submit" disabled={state !== "idle"}>
        {state === "sent" ? "Request sent" : state === "sending" ? "Sending…" : "Get priority access"}
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 12H21M13 4L21 12L13 20"/></svg>
      </button>
      <p className="vh-form-status" role="status">{status}</p>
      <a className="vh-call" href="tel:80077378443">
        <svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 14v-3a9 9 0 1 1 18 0v5M4 11h2v7H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm16 0h-2v7h2a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2Zm0 7c0 3-2 3-6 3"/><path d="M11 21h3" strokeWidth="2.5"/></svg>
        <span>Speak with our team<strong>800 PRESTIGE</strong></span>
        <svg width="19" height="19" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 13 13 3M3 3H13V13"/></svg>
      </a>
    </form>
  );
}
