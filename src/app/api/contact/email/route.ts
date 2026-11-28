import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookieName, hash, readBody, sameOrigin, store } from "@/lib/contact-server";
import { emailConfigured, validEmail } from "@/lib/email-config.mjs";
import { sendContactEmail } from "@/lib/email-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private", Vary: "Cookie" } });
function session(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined;
}
export function GET(request: NextRequest) {
  const response = json({ available: emailConfigured() });
  response.cookies.set(cookieName, session(request) || randomBytes(32).toString("hex"), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/contact", maxAge: 30 * 86400 });
  return response;
}
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!emailConfigured()) return json({ error: "unavailable" }, 503);
  const token = session(request);
  if (!token) return json({ error: "session" }, 401);
  let body: Record<string, unknown>;
  try { body = await readBody(request); } catch { return json({ error: "invalid", fields: ["body"] }, 400); }
  const { name, email, message, topic, requestId, website, consent } = body;
  const fields = [];
  if (typeof name !== "string" || !name.trim() || name.length > 80 || /[\r\n]/.test(name)) fields.push("name");
  if (typeof email !== "string" || !validEmail(email)) fields.push("email");
  if (typeof message !== "string" || !message.trim() || message.length > 2000) fields.push("message");
  if (typeof topic !== "string" || !["project", "opportunity", "mentorship", "other"].includes(topic)) fields.push("topic");
  if (typeof requestId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(requestId)) fields.push("requestId");
  if (consent !== true) fields.push("consent");
  // Older clients may still submit the trap; current forms omit it because
  // browser autofill can fill invisible text inputs on legitimate visits.
  if (website) return json({ error: "verification" }, 400);
  if (fields.length) return json({ error: "invalid", fields }, 400);
  // The checks above validate these values before constructing the enquiry.
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string" || typeof topic !== "string" || typeof requestId !== "string") return json({ error: "invalid" }, 400);
  const enquiry = { name: name.trim(), email: email.trim(), message: message.trim(), topic, requestId };
  try {
    const db = store();
    db.clean();
    const ip = process.env.CHAT_TRUST_PROXY === "true" ? request.headers.get("x-real-ip") || "unknown" : "shared";
    const reservation = db.reserveEmail(hash(token), requestId, hash(JSON.stringify(enquiry)), hash(ip));
    if (!reservation.fresh) return json({ status: reservation.status });
    try {
      await sendContactEmail(enquiry);
      db.finishEmail(requestId, "sent");
      return json({ status: "sent" });
    } catch {
      db.finishEmail(requestId, "uncertain");
      return json({ error: "delivery", status: "uncertain" }, 502);
    }
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    return json({ error: code === "limited" ? "limited" : code === "conflict" ? "invalid" : "unavailable" }, code === "limited" ? 429 : code === "conflict" ? 409 : 503);
  }
}
