import nextEnv from "@next/env";
import { randomBytes } from "node:crypto";

// Match Next.js env precedence. Never print credentials or raw API errors.
nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
const command = process.argv[2] || "check";
const token = process.env.TELEGRAM_BOT_TOKEN;
async function telegram(method, body = {}) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error();
    return data.result;
  } catch { throw new Error(`Telegram ${method} failed. Check your token, permissions and network. No credentials were logged.`); }
}
async function main() {
  if (command === "secret") { console.log(randomBytes(32).toString("hex")); return; }
  if (!token) throw new Error("Add your NEW bot token to .env.local (development) or .env.production (server). Never commit it.");
  if (!["discover", "register", "check"].includes(command)) throw new Error("Usage: npm run telegram:setup -- secret|discover|register|check");
  const bot = await telegram("getMe");
  console.log(`Connected to @${bot.username}`);
  const webhook = await telegram("getWebhookInfo");
  if (command === "discover") {
    if (webhook.url) throw new Error("This bot already has a webhook. Discovery is unavailable; use your existing private owner chat ID. No webhook was changed.");
    const updates = await telegram("getUpdates", { timeout: 0, allowed_updates: ["message"] });
    const owners = new Map();
    for (const update of updates) {
      const message = update.message;
      if (message?.chat?.type === "private" && message.from?.id === message.chat.id && !message.from?.is_bot) {
        owners.set(message.chat.id, message.from?.username ? `@${message.from.username}` : message.from?.first_name || "Private user");
      }
    }
    if (!owners.size) console.log(`Open https://t.me/${bot.username}, press Start, then run discovery again.`);
    for (const [id, name] of owners) console.log(`${name}: ${id}`);
    console.log("Choose YOUR account only and set TELEGRAM_OWNER_CHAT_ID. No account was selected automatically.");
    return;
  }
  if (command === "check") {
    console.log(`Webhook registered: ${Boolean(webhook.url)}`);
    console.log(`Pending updates: ${webhook.pending_update_count || 0}`);
    console.log(`Telegram reports a delivery error: ${Boolean(webhook.last_error_date)}`);
    console.log(`Owner configured: ${/^\d+$/.test(process.env.TELEGRAM_OWNER_CHAT_ID || "")}`);
    return;
  }
  const owner = process.env.TELEGRAM_OWNER_CHAT_ID;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!/^\d+$/.test(owner || "") || !/^[A-Za-z0-9_-]{32,256}$/.test(secret || "")) throw new Error("Set your private owner chat ID and a 32–256 character webhook secret first.");
  if (process.env.CHAT_ENABLED !== "true") throw new Error("Set CHAT_ENABLED=true on the server, deploy and restart the app before registration.");
  const origin = new URL(process.env.CONTACT_SITE_ORIGIN || "https://chheacoder.pro");
  if (origin.protocol !== "https:" || origin.pathname !== "/" || origin.search || origin.hash || origin.username || origin.password) throw new Error("CONTACT_SITE_ORIGIN must be a public HTTPS origin with no path or credentials.");
  const url = `${origin.origin}/api/telegram/webhook`;
  if (webhook.url && webhook.url !== url) throw new Error("This bot has a different webhook. Use a dedicated bot or explicitly resolve the existing integration first.");
  const chat = await telegram("getChat", { chat_id: owner });
  if (chat.type !== "private") throw new Error("The owner must be your private Telegram chat, not a group.");
  // Verify the deployed handler accepts these credentials before switching delivery.
  const probe = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": secret }, body: "{}", signal: AbortSignal.timeout(15000), redirect: "error" });
  if (!probe.ok) throw new Error("The deployed webhook is not ready. Check server environment and HTTPS, restart, and retry.");
  await telegram("setWebhook", { url, secret_token: secret, allowed_updates: ["message"], drop_pending_updates: false });
  console.log("Webhook registered. Send a website enquiry, then use Reply on that exact Telegram message to answer it. Return to the same browser to verify your reply.");
}
main().catch(error => {
  // Network errors can contain URLs. Only our own validation messages are safe to print.
  console.error(error instanceof TypeError || error?.name === "TimeoutError" ? "Setup could not connect. Check your HTTPS origin and network." : error.message);
  process.exitCode = 1;
});
