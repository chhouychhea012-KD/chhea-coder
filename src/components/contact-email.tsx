"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, ArrowLeft, Check, Copy, Mail, ShieldCheck, X } from "lucide-react";
import { useLanguage } from "./language-provider";
import { profile } from "@/data/portfolio";
import { createEmailDraft } from "@/lib/email-draft";
import { ContactEmailSend } from "./contact-email-send";
import styles from "./contact-email.module.css";

export function ContactEmail({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { language } = useLanguage();
  const km = language === "km";
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("project");
  const [message, setMessage] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [websiteMode, setWebsiteMode] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [showEmailApps, setShowEmailApps] = useState(false);
  const [mailAppRequested, setMailAppRequested] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const draft = createEmailDraft(profile.email, name, topic, message);

  useEffect(() => {
    if (!open) { dialog.current?.close(); return; }
    const element = dialog.current;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; element?.close(); };
  }, [open]);
  useEffect(() => {
    if (prepared) {
      heading.current?.focus({ preventScroll: true });
      dialog.current?.scrollTo({ top: 0 });
    }
  }, [prepared, websiteMode, sent]);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    setCopyState("idle"); setShowEmailApps(false); setMailAppRequested(false); setWebsiteMode(false); setSent(false); setPrepared(true);
  }
  async function copyDraft() {
    try { await navigator.clipboard.writeText(draft.copy); setCopyState("copied"); }
    catch { setCopyState("error"); }
  }

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="contact-email-title" aria-describedby="contact-email-description" onCancel={event => { event.preventDefault(); if (!sending) onClose(); }}>
    <button type="button" className={styles.close} disabled={sending} onClick={onClose} aria-label={km ? "បិទទម្រង់អ៊ីមែល" : "Close email form"}><X size={20} /></button>
    <span className={styles.icon}><Mail size={25} /></span>
    <span className={styles.eyebrow}>{km ? "តោះចាប់ផ្ដើមការសន្ទនា" : "LET’S START A CONVERSATION"}</span>
    <h3 id="contact-email-title" ref={heading} tabIndex={-1}>{sent ? (km ? "អរគុណសម្រាប់ការទាក់ទង។" : "Thanks for reaching out.") : prepared ? (km ? "ជ្រើសរបៀបផ្ញើសារ។" : "Choose how to send.") : (km ? "តោះសរសេរអ៊ីមែល។" : "Let’s write your email.")}</h3>
    <p id="contact-email-description" className={styles.description}>{sent ? (km ? "សូមពិនិត្យអ៊ីមែលរបស់អ្នកសម្រាប់ការឆ្លើយតប។" : "Keep an eye on your inbox for my reply.") : (km ? "រៀបចំសាររបស់អ្នក រួចផ្ញើតាមគណនីអ៊ីមែលរបស់អ្នក ឬដោយផ្ទាល់ពីគេហទំព័រនេះ។" : "Prepare your message, then send it from your own email account or directly from this website.")}</p>
    <div className={styles.recipient}><span>{km ? "ទៅ" : "To"}</span><strong>Chhea Chhouy</strong><span>{profile.email}</span></div>
    {!prepared ? <form onSubmit={prepare}>
      <fieldset>
        <legend className={styles.hidden}>{km ? "ព័ត៌មានអ៊ីមែល" : "Email details"}</legend>
        <label>{km ? "ឈ្មោះរបស់អ្នក (មិនចាំបាច់)" : "Your name (optional)"}<input autoFocus name="name" autoComplete="name" maxLength={80} value={name} onChange={event => setName(event.target.value)} placeholder={km ? "ឈ្មោះ" : "Your name"} /></label>
        <label>{km ? "ប្រធានបទ" : "What’s it about?"}<select name="topic" value={topic} onChange={event => setTopic(event.target.value)}><option value="project">{km ? "គម្រោង និងការសហការ" : "Project & collaboration"}</option><option value="opportunity">{km ? "ឱកាសការងារ" : "Work opportunity"}</option><option value="mentorship">{km ? "ការណែនាំ និងសហគមន៍" : "Mentorship & community"}</option><option value="other">{km ? "ផ្សេងទៀត" : "Something else"}</option></select></label>
        <label>{km ? "សាររបស់អ្នក" : "Your message"}<textarea name="message" required maxLength={2000} rows={4} value={message} onChange={event => setMessage(event.target.value)} placeholder={km ? "ប្រាប់ខ្ញុំអំពីគំនិត ឬសំណួររបស់អ្នក…" : "Tell me about your idea, goals, or question…"} /><span className={styles.count}>{message.length}/2000</span></label>
        <button className={styles.submit} type="submit" disabled={!message.trim()}>{km ? "រៀបចំអ៊ីមែល" : "Prepare email"} <ArrowUpRight size={17} /></button>
      </fieldset>
    </form> : <div className={styles.ready}>
      {!sent && <div className={styles.preview}><span>{km ? "ប្រធានបទ" : "SUBJECT"}</span><strong>{draft.subject}</strong><p>{draft.body}</p></div>}
      <ContactEmailSend active={websiteMode} initialName={name} topic={topic} message={message} km={km} onBack={() => setWebsiteMode(false)} onBusy={setSending} onSent={() => setSent(true)} />
      {!websiteMode && <>
      <a className={styles.submit} href={draft.gmail} target="_blank" rel="noopener noreferrer">{km ? "បន្តក្នុង Gmail" : "Continue in Gmail"} <ArrowUpRight size={17} /></a>
      <button type="button" className={styles.secondary} aria-expanded={showEmailApps} aria-controls="email-app-options" onClick={() => setShowEmailApps(value => !value)}><Mail size={17} />{km ? "ប្រើកម្មវិធីអ៊ីមែលផ្សេង" : "Use another email app"}</button>
      {showEmailApps && <div id="email-app-options" className={styles.appOptions}>
        <p>{km ? "ជ្រើសរបៀបបើកសាររបស់អ្នក" : "Choose where to open your draft"}</p>
        <a className={styles.secondary} href={draft.outlook} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={17} />{km ? "Outlook.com ក្នុងកម្មវិធីរុករក" : "Outlook.com in your browser"}</a>
        <a className={styles.secondary} href={draft.mailto} onClick={() => setMailAppRequested(true)}><Mail size={17} />{km ? "បើកកម្មវិធីអ៊ីមែលលំនាំដើម" : "Open default email app"}</a>
        <p className={styles.notice}>{km ? "ត្រូវមានកម្មវិធីអ៊ីមែលដែលបានកំណត់នៅលើឧបករណ៍របស់អ្នក។ បើគ្មាន សូមប្រើ Gmail ឬ Outlook.com ក្នុងកម្មវិធីរុករក។" : "Requires an email app set up on your device. No app installed? Use Gmail or Outlook.com in your browser."}</p>
        {mailAppRequested && <p className={styles.notice} role="status">{km ? "មិនមានកម្មវិធីបើក? សូមប្រើជម្រើសក្នុងកម្មវិធីរុករក ឬចម្លងអ៊ីមែលខាងក្រោម រួចបិទភ្ជាប់ក្នុងកម្មវិធីអ៊ីមែលរបស់អ្នក។ មិនទាន់បានផ្ញើសារទេ។" : "Nothing opened? Choose a browser option, or use Copy email draft below and paste it into your email service. Your message has not been sent."}</p>}
      </div>}
      <p className={styles.notice}>{km ? "មិនទាន់បានផ្ញើទេ។ សូមពិនិត្យអាសយដ្ឋាន From មុនចុច Send។ អ្នកប្រហែលជាត្រូវចូលគណនីជាមុន។" : "Not sent yet. Check the From address before pressing Send. You may need to sign in first."}</p>
      <div className={styles.websiteChoice}>
        <span>{km ? "មិនចង់បើកកម្មវិធីអ៊ីមែល?" : "Prefer to stay here?"}</span>
        <button type="button" className={styles.secondary} onClick={() => setWebsiteMode(true)}><Mail size={17} />{km ? "ផ្ញើពីគេហទំព័រនេះ" : "Send from this website"}</button>
        <p className={styles.notice}>{km ? "ផ្ញើតាមគេហទំព័រ ហើយទទួលចម្លើយតាមអ៊ីមែលរបស់អ្នក។" : "The website sends it for you. Replies go to the email address you provide."}</p>
      </div>
      <div className={styles.actions}><button type="button" onClick={() => setPrepared(false)}><ArrowLeft size={15} />{km ? "កែសារ" : "Edit message"}</button><button type="button" onClick={copyDraft}>{copyState === "copied" ? <Check size={15} /> : <Copy size={15} />}{copyState === "copied" ? (km ? "បានចម្លង" : "Copied") : (km ? "ចម្លងអ៊ីមែល" : "Copy email draft")}</button></div>
      <p className={styles.feedback} role="status">{copyState === "copied" ? (km ? "បានចម្លងអាសយដ្ឋាន ប្រធានបទ និងសារ។" : "Recipient, subject and message copied.") : copyState === "error" ? (km ? "សូមជ្រើស និងចម្លងសារខាងលើដោយខ្លួនឯង។" : "Couldn’t copy automatically. Select and copy the preview above.") : ""}</p>
      </>}
    </div>}
    <div className={styles.footer}><span><ShieldCheck size={15} />{km ? "អ្នកជ្រើសរបៀបផ្ញើ" : "You choose how to send"}</span><span>{km ? "ចម្លើយទៅកាន់អ៊ីមែលរបស់អ្នក" : "Replies go to your inbox"}</span></div>
  </dialog>;
}
