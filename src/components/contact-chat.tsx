"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, CheckCheck, LoaderCircle, Mail, MessageSquare, RotateCcw, Send, ShieldCheck } from "lucide-react";
import { useLanguage } from "./language-provider";
import styles from "./contact-chat.module.css";

type Message = { id: number; role: "visitor" | "owner"; text: string; status: string; created: number };
type ChatResponse = { available?: boolean; messages?: Message[]; status?: string; error?: string };

export function ContactChat({ onEmail }: { onEmail: () => void }) {
  const { language } = useLanguage();
  const km = language === "km";
  const [available, setAvailable] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [syncError, setSyncError] = useState(false);
  const [draft, setDraft] = useState("");
  const [syncRequest, setSyncRequest] = useState(0);
  const requestId = useRef<string | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const requestVersion = useRef(0);
  const polling = useRef(true);
  const stickToLatest = useRef(true);
  const sendInFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    async function sync() {
      if (busy || document.hidden || !polling.current) return;
      busy = true;
      const version = requestVersion.current;
      try {
        const response = await fetch("/api/contact", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) });
        if (!response.ok) throw new Error("sync");
        const data: ChatResponse = await response.json();
        if (controller.signal.aborted || version !== requestVersion.current) return;
        setAvailable(Boolean(data.available));
        setMessages(data.messages || []);
        polling.current = Boolean(data.messages?.length);
        setSyncError(false);
      } catch {
        if (!controller.signal.aborted && version === requestVersion.current) setSyncError(true);
      } finally { busy = false; }
    }
    void sync();
    const timer = window.setInterval(sync, 8000);
    document.addEventListener("visibilitychange", sync);
    return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", sync); };
  }, [syncRequest]);

  useEffect(() => {
    const element = transcript.current;
    if (element && stickToLatest.current) element.scrollTop = element.scrollHeight;
  }, [messages.length]);

  function scrollToLatest() {
    stickToLatest.current = true;
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }

  function reconnect() {
    polling.current = true;
    setSyncRequest(value => value + 1);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendInFlight.current || !available) return;
    const form = new FormData(event.currentTarget);
    if (!String(form.get("name") || "").trim() || !draft.trim()) { setNotice("invalid"); return; }
    sendInFlight.current = true;
    stickToLatest.current = true;
    requestId.current ??= crypto.randomUUID();
    requestVersion.current += 1;
    polling.current = true;
    setSending(true);
    setNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), topic: form.get("topic"), message: draft, website: form.get("website"), consent: form.get("consent") === "on", requestId: requestId.current }),
        signal: AbortSignal.timeout(20000),
      });
      const data: ChatResponse = await response.json();
      requestVersion.current += 1;
      if (data.messages) setMessages(data.messages);
      if (response.ok && data.status === "sent") {
        setDraft(""); requestId.current = null; setNotice("sent");
      } else if (data.status === "pending" || data.status === "uncertain" || data.error === "delivery") {
        // Retain this ID so retries never duplicate an enquiry in Telegram.
        setNotice("delivery");
      } else { setNotice(data.error || "unavailable"); }
    } catch { setNotice("network"); }
    finally { sendInFlight.current = false; setSending(false); }
  }

  const notices: Record<string, string> = km ? {
    sent: "បានផ្ញើទៅ Chhea ហើយ។ ចម្លើយនឹងបង្ហាញនៅទីនេះពេលគាត់ឆ្លើយ។",
    delivery: "មិនអាចបញ្ជាក់ការដឹកជញ្ជូនសារបានទេ។ សូមទាក់ទងតាមអ៊ីមែល ប្រសិនបើអ្នកមិនទទួលបានចម្លើយ។",
    network: "ការតភ្ជាប់ត្រូវបានរំខាន។ សូមចុចផ្ញើម្ដងទៀតដើម្បីពិនិត្យសារដដែល។",
    limited: "អ្នកបានផ្ញើសារច្រើនពេក។ សូមរង់ចាំបន្តិច ឬទាក់ទងតាមអ៊ីមែល។",
    session: "សូមផ្ទុកទំព័រឡើងវិញ មុននឹងផ្ញើសារ។",
    invalid: "សូមពិនិត្យឈ្មោះ អ៊ីមែល និងសាររបស់អ្នក។",
    unavailable: "ការជជែកមិនអាចប្រើបាននៅពេលនេះ។ សូមទាក់ទងតាមអ៊ីមែល។",
  } : {
    sent: "Delivered to Chhea. His reply will appear here when he responds.",
    delivery: "Delivery could not be confirmed. If you do not receive a reply, please use email.",
    network: "Connection interrupted. Press Send again to check the same message safely.",
    limited: "You have sent several messages. Please try again later or use email.",
    session: "Please refresh this page before sending your message.",
    invalid: "Please check your name, email and message, then try again.",
    unavailable: "Chat is temporarily unavailable. Please contact me by email.",
  };

  return <section className={styles.card} aria-labelledby="contact-chat-title">
    <div className={styles.intro}>
      <span className={styles.eyebrow}><MessageSquare size={15} aria-hidden="true" /> {km ? "ចាប់ផ្ដើមការសន្ទនា" : "LET’S TALK"}</span>
      <h3 id="contact-chat-title">{km ? "គំនិតរបស់អ្នក។ ជំហានបន្ទាប់របស់យើង។" : "Your idea. Our next conversation."}</h3>
      <p>{km ? "គម្រោង ឱកាសការងារ ឬសំណួរ — ចែករំលែកជាមួយខ្ញុំ។" : "A project, an opportunity, or a question — I’d love to hear it."}</p>
      <ol className={styles.steps}><li><span>01</span><div><strong>{km ? "ចែករំលែកគំនិត" : "Start with your idea"}</strong><p>{km ? "ប្រាប់ខ្ញុំពីអ្វីដែលអ្នកចង់បង្កើត។" : "Tell me what you’d like to build."}</p></div></li><li><span>02</span><div><strong>{km ? "ខ្ញុំឆ្លើយផ្ទាល់" : "Get a personal reply"}</strong><p>{km ? "ខ្ញុំនឹងអាន ហើយឆ្លើយពេលទំនេរ។" : "I’ll read it and reply when available."}</p></div></li><li><span>03</span><div><strong>{km ? "បន្តនៅទីនេះ" : "Keep the conversation going"}</strong><p>{km ? "ត្រឡប់មកកម្មវិធីរុករកនេះដើម្បីមើលចម្លើយ។" : "Come back to this browser for replies."}</p></div></li></ol>
      <div className={styles.emailOption}><Mail size={20} aria-hidden="true" /><div><strong>{km ? "ចង់ប្រើអ៊ីមែល?" : "More comfortable with email?"}</strong><button type="button" className={styles.email} onClick={onEmail} aria-haspopup="dialog">{km ? "សរសេរអ៊ីមែល" : "Write an email"} <ArrowUpRight size={15} aria-hidden="true" /></button></div></div>
      <p className={styles.privacy}><ShieldCheck size={17} aria-hidden="true" />{km ? "សារត្រូវបានផ្ញើឯកជនតាម Telegram និងរក្សាទុកលើគេហទំព័រ ៣០ ថ្ងៃ។ សូមកុំផ្ញើពាក្យសម្ងាត់ ឬព័ត៌មានរសើប។" : "Messages are shared privately with me through Telegram and kept on this site for 30 days. Please don’t send passwords or sensitive information."}</p>
    </div>
    <div className={styles.workspace}>
      <div className={styles.chatHeader}><div className={styles.person}><span className={styles.avatar} aria-hidden="true">CC</span><div><strong>Chhea Chhouy</strong><span>{km ? "ការសន្ទនារបស់អ្នក" : "Your conversation"}</span></div></div><span className={styles.privateLabel}><ShieldCheck size={13} aria-hidden="true" />{km ? "ឯកជន" : "Private"}</span></div>
      <div className={styles.transcript} ref={transcript} tabIndex={0} onScroll={event => { const element = event.currentTarget; stickToLatest.current = element.scrollHeight - element.scrollTop - element.clientHeight < 60; }} role="log" aria-label={km ? "ប្រវត្តិសារ" : "Message history"} aria-live="polite" aria-relevant="additions text">
        {messages.length === 0 ? <div className={styles.welcome}><span className={styles.welcomeIcon}><MessageSquare size={23} aria-hidden="true" /></span><div><p>{km ? "ការសន្ទនាដ៏ល្អ ចាប់ផ្ដើមពីពាក្យសួស្តី។" : "A good conversation starts with hello."}</p><span>{km ? "ផ្ញើសារខាងក្រោម។ ចម្លើយរបស់ខ្ញុំនឹងបង្ហាញនៅទីនេះ។" : "Send a note below. My reply will appear here."}</span></div></div> : messages.map(message => <article key={message.id} className={`${styles.message} ${message.role === "visitor" ? styles.visitor : styles.owner}`}>
          <strong>{message.role === "owner" ? "Chhea" : km ? "អ្នក" : "You"}</strong><p>{message.text}</p>
          <span><time dateTime={new Date(message.created).toISOString()} title={new Date(message.created).toLocaleString(km ? "km-KH" : "en-GB")}>{new Date(message.created).toLocaleTimeString(km ? "km-KH" : "en-GB", { hour: "2-digit", minute: "2-digit" })}</time>{message.role === "visitor" && <> · {message.status === "sent" ? <><CheckCheck size={12} aria-hidden="true" /> {km ? "បានផ្ញើ" : "Delivered"}</> : message.status === "pending" ? (km ? "កំពុងផ្ញើ" : "Sending") : (km ? "មិនទាន់បញ្ជាក់" : "Delivery unconfirmed")}</>}</span>
        </article>)}
      </div>
      <div className={styles.conversationTools}><p className={styles.sync} role="status">{syncError ? (km ? "ការតភ្ជាប់ត្រូវបានរំខាន។" : "Connection interrupted.") : available === null ? (km ? "កំពុងភ្ជាប់…" : "Connecting…") : available === false ? (km ? "ការជជែកមិនអាចប្រើបាន" : "Chat unavailable") : (km ? "សារត្រូវបានរក្សាទុក ៣០ ថ្ងៃ។" : "Conversation kept for 30 days.")}</p>{syncError ? <button type="button" onClick={reconnect}><RotateCcw size={13} aria-hidden="true" />{km ? "ភ្ជាប់ម្ដងទៀត" : "Reconnect"}</button> : messages.length > 0 ? <button type="button" onClick={scrollToLatest}><ArrowDown size={13} aria-hidden="true" />{km ? "សារថ្មីបំផុត" : "Latest messages"}</button> : null}</div>
      <form onSubmit={send} className={styles.form} aria-busy={sending}>
        <div className={styles.composeHeading}><span>{km ? "សាររបស់អ្នក" : "YOUR MESSAGE"}</span><span>{km ? "បំពេញគ្រប់ប្រអប់" : "All fields required"}</span></div>
        <fieldset disabled={!available || sending}>
          <legend className={styles.srOnly}>{km ? "ផ្ញើសារទៅ Chhea" : "Send a message to Chhea"}</legend>
          <div className={styles.fields}>
            <label>{km ? "ឈ្មោះរបស់អ្នក" : "Your name"}<input name="name" autoComplete="name" required maxLength={80} placeholder={km ? "ឈ្មោះ" : "Your name"} /></label>
            <label>{km ? "អ៊ីមែល" : "Email address"}<input type="email" name="email" autoComplete="email" required maxLength={200} placeholder="you@example.com" /></label>
          </div>
          <label>{km ? "ប្រធានបទ" : "What would you like to discuss?"}<select name="topic" defaultValue="project"><option value="project">{km ? "គម្រោងថ្មី" : "A project or collaboration"}</option><option value="opportunity">{km ? "ឱកាសការងារ" : "A work opportunity"}</option><option value="mentorship">{km ? "ការណែនាំ និងសហគមន៍" : "Mentorship or community"}</option><option value="other">{km ? "ផ្សេងទៀត" : "Something else"}</option></select></label>
          <label>{km ? "សាររបស់អ្នក" : "Your message"}<textarea name="message" required maxLength={2000} rows={4} value={draft} aria-describedby="contact-message-count" onChange={event => { setDraft(event.target.value); requestId.current = null; setNotice(""); }} placeholder={km ? "ចែករំលែកគោលដៅ ពេលវេលា ឬសំណួររបស់អ្នក…" : "Share your goals, timeline, or a question…"} /><span id="contact-message-count" className={styles.count}>{draft.length.toLocaleString()}/2,000</span></label>
          <div className={styles.trap} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <label className={styles.consent}><input type="checkbox" name="consent" required /><span>{km ? "ខ្ញុំយល់ព្រមចែករំលែកឈ្មោះ អ៊ីមែល និងសារជាមួយ Chhea តាម Telegram ដើម្បីទទួលចម្លើយ។" : "I agree to share my name, email and message with Chhea through Telegram to receive a reply."}</span></label>
          <button className={styles.send} type="submit">{sending ? <LoaderCircle className={styles.spin} size={17} /> : <Send size={17} />}{sending ? (km ? "កំពុងផ្ញើ…" : "Sending…") : (km ? "ផ្ញើសារ" : "Send message")}</button>
        </fieldset>
        <div className={styles.feedback} data-state={notice === "sent" ? "success" : "notice"} role="status">{available === false || (available === null && syncError) ? <>{km ? "សូមទាក់ទងតាមអ៊ីមែល ខណៈការជជែកមិនទាន់អាចប្រើបាន។" : "Chat is currently unavailable. You can still reach me by email."} <button type="button" onClick={onEmail} aria-haspopup="dialog">{km ? "ផ្ញើអ៊ីមែល" : "Send an email"} ↗</button></> : notice ? (notices[notice] || notices.unavailable) : available === null ? (km ? "កំពុងភ្ជាប់…" : "Connecting to chat…") : ""}</div>
      </form>
    </div>
  </section>;
}
