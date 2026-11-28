"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, LoaderCircle, Send } from "lucide-react";
import styles from "./contact-email.module.css";

type Props = {
  active: boolean; initialName: string; topic: string; message: string; km: boolean;
  onBack: () => void; onBusy: (busy: boolean) => void; onSent: () => void;
};

export function ContactEmailSend({ active, initialName, topic, message, km, onBack, onBusy, onSent }: Props) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const request = useRef<{ fingerprint: string; id: string } | null>(null);
  const busy = useRef(false);
  const locked = ["sending", "unknown", "pending", "uncertain"].includes(status);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    fetch("/api/contact/email", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) })
      .then(async response => { const data = await response.json(); if (!controller.signal.aborted) setAvailable(response.ok && data.available === true); })
      .catch(() => { if (!controller.signal.aborted) setAvailable(false); });
    return () => controller.abort();
  }, [active]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !available || !consent) return;
    busy.current = true; onBusy(true); setStatus("sending"); setError("");
    // Read the displayed values too: browser autofill can update the inputs
    // without dispatching React's change event before the form is submitted.
    const submittedName = (nameInput.current?.value ?? name).trim();
    const submittedEmail = (emailInput.current?.value ?? email).trim();
    setName(submittedName); setEmail(submittedEmail);
    // Only submit visitor-facing fields. A hidden text honeypot previously
    // received autofill values and incorrectly blocked legitimate enquiries.
    const payload = { name: submittedName, email: submittedEmail, topic, message, consent };
    const fingerprint = JSON.stringify(payload);
    if (request.current?.fingerprint !== fingerprint) request.current = { fingerprint, id: crypto.randomUUID() };
    try {
      const response = await fetch("/api/contact/email", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, requestId: request.current.id }), signal: AbortSignal.timeout(45000),
      });
      const data = await response.json();
      if (response.ok && data.status === "sent") { setStatus("sent"); onSent(); }
      else if (["pending", "uncertain"].includes(data.status)) setStatus(data.status);
      else {
        setStatus("error");
        const invalidFields: string[] = Array.isArray(data.fields) ? data.fields : [];
        setError(data.error === "verification"
          ? (km ? "ការផ្ទៀងផ្ទាត់ទម្រង់បរាជ័យ។ សូមផ្ទុកទំព័រឡើងវិញ ហើយកុំប្រើមុខងារបំពេញទម្រង់ទាំងអស់ដោយស្វ័យប្រវត្តិ។" : "Form verification failed. Reload the page and avoid extensions that fill every field automatically.")
          : data.error === "limited"
          ? (km ? "បានផ្ញើច្រើនពេក។ សូមរង់ចាំ ហើយព្យាយាមម្ដងទៀត។" : "Too many requests. Please wait before trying again.")
          : data.error === "invalid"
            ? invalidFields.includes("name") || invalidFields.includes("email")
              ? (km ? "សូមបញ្ចូលឈ្មោះ និងអាសយដ្ឋានអ៊ីមែលដែលត្រឹមត្រូវ។" : "Enter your name and a valid email address.")
              : invalidFields.includes("consent")
                ? (km ? "សូមធីកប្រអប់យល់ព្រម មុនផ្ញើសារ។" : "Please tick the consent checkbox before sending.")
                : invalidFields.includes("message") || invalidFields.includes("topic")
                  ? (km ? "សូមត្រឡប់ទៅកែសារ និងជ្រើសប្រធានបទ។" : "Go back to edit your message and choose a topic.")
                  : (km ? "សំណើផ្ញើមិនត្រឹមត្រូវ។ សូមផ្ទុកទំព័រឡើងវិញ ហើយព្យាយាមម្ដងទៀត។" : "The send request is invalid. Reload the page and try again.")
            : data.error === "session"
              ? (km ? "សូមផ្ទុកទំព័រឡើងវិញ មុនផ្ញើសារ។" : "Your contact session expired. Reload the page before sending.")
            : (km ? "មិនអាចផ្ញើបានទេ។ សូមប្រើ Gmail ឬកម្មវិធីអ៊ីមែលផ្សេង។" : "Website sending is unavailable. Please use Gmail or another email app."));
      }
    } catch { setStatus("unknown"); }
    finally { busy.current = false; onBusy(false); }
  }

  return <section hidden={!active} aria-label={km ? "ផ្ញើពីគេហទំព័រ" : "Send from this website"}>
    {status === "sent" ? <div className={styles.success} role="status">
      <Check size={32} /><h4>{km ? "បានផ្ញើសាររបស់អ្នក។" : "Your message has been sent."}</h4>
      <p>{km ? `ខ្ញុំនឹងឆ្លើយតបទៅ ${email}។` : `I’ll reply to ${email}. You don’t need to send it again from an email app.`}</p>
    </div> : <>
      <p className={styles.notice}>{km ? "ផ្ញើដោយផ្ទាល់ពីគេហទំព័រ។ សូមបញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីឱ្យខ្ញុំឆ្លើយតបទៅអ្នក។" : "No email app needed. The website sends your message on your behalf. Enter your email so I can reply directly to you."}</p>
      <form onSubmit={send} className={styles.websiteForm}>
        <fieldset disabled={locked}>
          <legend className={styles.hidden}>{km ? "ព័ត៌មានសម្រាប់ឆ្លើយតប" : "Your reply details"}</legend>
          <label>{km ? "ឈ្មោះរបស់អ្នក" : "Your name"}<input ref={nameInput} required name="name" autoComplete="name" maxLength={80} value={name} onChange={event => setName(event.target.value)} /></label>
          <label>{km ? "អ៊ីមែលសម្រាប់ឆ្លើយតប" : "Your email for replies"}<input ref={emailInput} required type="email" name="email" autoComplete="email" maxLength={200} value={email} onChange={event => setEmail(event.target.value)} /></label>
          <label className={styles.consent}><input required type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />{km ? "ខ្ញុំយល់ព្រមចែករំលែកឈ្មោះ អ៊ីមែល និងសារជាមួយ Chhea ដើម្បីទទួលការឆ្លើយតប។" : "I agree to share my name, email and message with Chhea to receive a reply."}</label>
        </fieldset>
        <p role="status" className={styles.feedback}>
          {available === null ? (km ? "កំពុងពិនិត្យសេវាអ៊ីមែល…" : "Checking email service…") : available === false ? (km ? "សេវាផ្ញើអ៊ីមែលមិនអាចប្រើបាន។ សូមប្រើកម្មវិធីអ៊ីមែល។" : "Website sending is unavailable. You can still use an email app.") : ""}
          {status === "unknown" || status === "pending" ? (km ? "មិនទាន់អាចបញ្ជាក់ការផ្ញើបានទេ។ សូមពិនិត្យស្ថានភាព មុនផ្ញើម្ដងទៀត។" : "Sending is not confirmed yet. Check the status before sending another copy.") : status === "uncertain" ? (km ? "មិនអាចបញ្ជាក់ការផ្ញើបានទេ។ សារអាចត្រូវបានផ្ញើរួច។ សូមរង់ចាំការឆ្លើយតប មុនផ្ញើម្ដងទៀត។" : "We couldn’t confirm delivery. Your message may already have been sent. Please wait for a reply before sending another copy.") : error}
        </p>
        <button type="submit" className={styles.submit} disabled={!available || !consent || !name.trim() || !email.trim() || status === "sending" || status === "uncertain"}>
          {status === "sending" ? <LoaderCircle className={styles.spin} size={17} /> : <Send size={17} />}
          {status === "sending" ? (km ? "កំពុងផ្ញើ…" : "Sending…") : status === "unknown" || status === "pending" ? (km ? "ពិនិត្យស្ថានភាព" : "Check send status") : (km ? "ផ្ញើសារឥឡូវនេះ" : "Send message now")}
        </button>
      </form>
      <div className={styles.actions}><button type="button" disabled={status === "sending"} onClick={onBack}><ArrowLeft size={15} />{km ? "ជ្រើសរបៀបផ្ញើផ្សេង" : "Choose another sending option"}</button></div>
    </>}
  </section>;
}
