"use client";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from "lucide-react";
import { profile, ui } from "@/data/portfolio";
import { useLanguage } from "@/components/language-provider";
import { ContactChat } from "@/components/contact-chat";
import { ContactEmail } from "@/components/contact-email";
import { ContactLocation } from "@/components/contact-location";

export function ContactPanel() {
  const { language } = useLanguage();
  const [emailOpen, setEmailOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");
  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopyState("success"); }
    catch { setCopyState("error"); }
  }
  return <div className="contact-surface">
    <div className="contact-eyebrow"><span className="pulse-dot" /> 06 / {language === "en" ? "LET'S CONNECT" : "ទំនាក់ទំនង"}</div>
    <h2>{language === "en" ? <>Have a project in mind?<br /><span>Let&apos;s build something great.</span></> : <>មានគម្រោងក្នុងចិត្ត?<br /><span>តោះបង្កើតអ្វីដ៏ល្អជាមួយគ្នា។</span></>}</h2>
    <p>{language === "en" ? "I'm always interested in meaningful software projects, developer communities, and learning opportunities." : "ខ្ញុំតែងតែចាប់អារម្មណ៍លើគម្រោងសូហ្វវែរមានន័យ សហគមន៍អ្នកអភិវឌ្ឍន៍ និងឱកាសរៀនសូត្រ។"}</p>
    <ContactChat onEmail={() => setEmailOpen(true)} />
    <ContactEmail open={emailOpen} onClose={() => setEmailOpen(false)} />
    <div className="contact-actions"><button type="button" className="button button-light" onClick={() => setEmailOpen(true)} aria-haspopup="dialog">{language === "en" ? "Send an Email" : "ផ្ញើអ៊ីមែល"} <ArrowUpRight size={18} /></button>
      <button type="button" className="button button-ghost" onClick={copyEmail}>{copyState === "success" ? <Check size={17}/> : <Copy size={17}/>} {copyState === "success" ? (language === "en" ? "Email Copied" : "បានចម្លងអ៊ីមែល") : (language === "en" ? "Copy Email" : "ចម្លងអ៊ីមែល")}</button>
    </div>
    <span className="copy-feedback" role="status">{copyState === "error" ? ui(language, `Could not copy automatically. Email: ${profile.email}`, `មិនអាចចម្លងបានទេ។ អ៊ីមែល៖ ${profile.email}`) : copyState === "success" ? ui(language, "Email address copied to clipboard.", "បានចម្លងអាសយដ្ឋានអ៊ីមែលទៅក្ដារតម្បៀតខ្ទាស់ហើយ។") : ""}</span>
    <div className="contact-bottom"><a href={`mailto:${profile.email}`}><Mail size={17} /> {profile.email}</a><div><a href="https://github.com/chhouychhea012-KD" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={20}/></a><a href="https://www.linkedin.com/in/chhea-chhouy-337667374/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={20}/></a></div></div>
    <ContactLocation />
  </div>;
}
