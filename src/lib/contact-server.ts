import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { ChatStore } from "./chat-store";

export const cookieName = "chhea_contact";
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export function configured() {
  return process.env.CHAT_ENABLED === "true" && Boolean(process.env.TELEGRAM_BOT_TOKEN && /^\d+$/.test(process.env.TELEGRAM_OWNER_CHAT_ID || "") && /^[A-Za-z0-9_-]{32,256}$/.test(process.env.TELEGRAM_WEBHOOK_SECRET || ""));
}
const globalChat = globalThis as typeof globalThis & { contactStore?: ChatStore };
export function store() {
  // Runtime data lives on persistent storage; it must not be bundled at build time.
  return globalChat.contactStore ??= new ChatStore(resolve(/* turbopackIgnore: true */ process.env.CHAT_DB_PATH || "./.data/contact.sqlite"));
}
export function validSecret(value: string | null) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  return Boolean(value && expected && timingSafeEqual(Buffer.from(hash(value)), Buffer.from(hash(expected))));
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.CONTACT_SITE_ORIGIN || (process.env.NODE_ENV === "production" ? "https://chheacoder.pro" : new URL(request.url).origin);
  return origin === expected;
}
export async function readBody(request: Request, maxBytes = 16384): Promise<Record<string, unknown>> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) { await reader.cancel(); throw new Error("body"); }
    chunks.push(value);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("body");
  return body;
}
type Enquiry = { id: number; name: string; email: string; topic: string; message: string };
const enquiryTopics: Record<string, string> = {
  project: "🚀 Project & collaboration",
  opportunity: "💼 Work opportunity",
  mentorship: "🎓 Mentorship & community",
  other: "💡 General enquiry",
};
// Visitor content must remain literal text inside Telegram's HTML formatting.
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function formatEnquiry(enquiry: Enquiry) {
  return [
    `💬 <b>New website enquiry</b>  <code>#${String(enquiry.id).padStart(4, "0")}</code>`,
    "<i>CHHEA CODER · Contact inbox</i>",
    "",
    `👤 <b>${escapeHtml(enquiry.name)}</b>`,
    `✉️ ${escapeHtml(enquiry.email)}`,
    escapeHtml(enquiryTopics[enquiry.topic] || enquiryTopics.other),
    "",
    "<b>Message</b>",
    `<blockquote>${escapeHtml(enquiry.message)}</blockquote>`,
    "",
    "↩️ <b>Reply to this message</b>",
    "<i>Your text reply appears in the visitor’s website chat.</i>",
  ].join("\n");
}
export async function notifyOwner(enquiry: Enquiry): Promise<number> {
  // Never include the credential-bearing URL or Telegram error payload in logs/responses.
  try {
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_OWNER_CHAT_ID,
        text: formatEnquiry(enquiry),
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        reply_markup: { force_reply: true, input_field_placeholder: "Write your reply to this website visitor…" },
      }),
      signal: AbortSignal.timeout(12000), cache: "no-store",
    });
    const data = await response.json();
    if (!response.ok || !data.ok || !Number.isSafeInteger(data.result?.message_id)) throw new Error("delivery");
    return data.result.message_id;
  } catch { throw new Error("delivery"); }
}
