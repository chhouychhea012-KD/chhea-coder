import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { configured, cookieName, hash, notifyOwner, readBody, sameOrigin, store } from "@/lib/contact-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store, private", "Vary": "Cookie" };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers });
function session(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined;
}
export async function GET(request: NextRequest) {
  if (!configured()) return json({ available: false, messages: [] });
  try {
    const token = session(request) || randomBytes(32).toString("hex");
    const db = store();
    db.clean();
    const response = json({ available: true, messages: db.list(hash(token)) });
    response.cookies.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/contact", maxAge: 30 * 86400 });
    return response;
  } catch { return json({ error: "unavailable" }, 503); }
}
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (!configured()) return json({ error: "unavailable" }, 503);
  const token = session(request);
  if (!token) return json({ error: "session" }, 401);
  let body: Record<string, unknown>;
  try { body = await readBody(request); } catch { return json({ error: "invalid" }, 400); }
  const { name, email, message, topic, requestId, website, consent } = body;
  if (typeof name !== "string" || !name.trim() || name.length > 80 || /[\r\n]/.test(name) ||
    typeof email !== "string" || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== "string" || !message.trim() || message.length > 2000 ||
    typeof topic !== "string" || !["project", "opportunity", "mentorship", "other"].includes(topic) ||
    typeof requestId !== "string" || !/^[a-f0-9-]{36}$/.test(requestId) || website || consent !== true) return json({ error: "invalid" }, 400);
  try {
    const db = store();
    db.clean();
    const ip = process.env.CHAT_TRUST_PROXY === "true" ? request.headers.get("x-real-ip") || "unknown" : "shared";
    const reservation = db.reserve(hash(token), requestId, message.trim(), hash(ip));
    if (!reservation.fresh) return json({ status: reservation.status, messages: db.list(hash(token)) });
    try {
      const telegramId = await notifyOwner({ id: reservation.id, name: name.trim(), email: email.trim(), topic, message: message.trim() });
      db.delivered(reservation.id, telegramId);
    } catch {
      db.uncertain(reservation.id);
      return json({ error: "delivery", messages: db.list(hash(token)) }, 502);
    }
    return json({ status: "sent", messages: db.list(hash(token)) });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    return json({ error: code === "limited" ? "limited" : code === "conflict" ? "invalid" : "unavailable" }, code === "limited" ? 429 : code === "conflict" ? 409 : 503);
  }
}
