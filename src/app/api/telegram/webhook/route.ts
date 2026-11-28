import { configured, readBody, store, validSecret } from "@/lib/contact-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (!configured()) return new Response(null, { status: 503 });
  if (!validSecret(request.headers.get("x-telegram-bot-api-secret-token"))) return new Response(null, { status: 401 });
  let body;
  // Telegram includes the quoted enquiry, so allow room for two Unicode messages.
  try { body = await readBody(request, 65536); } catch { return new Response(null, { status: 400 }); }
  const update = body as { update_id?: number; message?: { message_id?: number; text?: string; chat?: { id?: number; type?: string }; from?: { id?: number }; reply_to_message?: { message_id?: number } } };
  const message = update.message;
  const owner = process.env.TELEGRAM_OWNER_CHAT_ID;
  if (!message || String(message.chat?.id) !== owner || String(message.from?.id) !== owner || message.chat?.type !== "private") return Response.json({ ok: true });
  if (typeof message.text !== "string" || !message.text.trim() || message.text.length > 4096 || !Number.isSafeInteger(update.update_id) || !Number.isSafeInteger(message.message_id) || !Number.isSafeInteger(message.reply_to_message?.message_id)) return Response.json({ ok: true });
  try {
    const db = store();
    db.clean();
    db.reply(update.update_id!, message.reply_to_message!.message_id!, message.message_id!, message.text);
    return Response.json({ ok: true });
  } catch { return new Response(null, { status: 503 }); }
}
