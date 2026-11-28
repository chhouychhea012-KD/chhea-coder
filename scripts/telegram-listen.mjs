import nextEnv from "@next/env";
import { setTimeout as delay } from "node:timers/promises";

nextEnv.loadEnvConfig(process.cwd(), true);
const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const origin = new URL(process.env.CONTACT_SITE_ORIGIN || "http://localhost:3000");
const stop = new AbortController();
process.on("SIGINT", () => stop.abort());
process.on("SIGTERM", () => stop.abort());

async function telegram(method, body = {}) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.any([stop.signal, AbortSignal.timeout(35000)]),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error("telegram");
  return data.result;
}

async function main() {
  if (!token || !secret || !process.env.TELEGRAM_OWNER_CHAT_ID || process.env.CHAT_ENABLED !== "true") {
    console.error("Configure the bot token, owner ID, webhook secret and CHAT_ENABLED=true in .env.local first.");
    process.exitCode = 1; return;
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) || !["http:", "https:"].includes(origin.protocol) || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    console.error("This listener is for localhost development only. Use the HTTPS webhook in production.");
    process.exitCode = 1; return;
  }
  const webhook = await telegram("getWebhookInfo");
  if (webhook.url) {
    console.error("A webhook is already registered. Local polling was not started and the existing integration was not changed.");
    process.exitCode = 1; return;
  }
  const target = `${origin.origin}/api/telegram/webhook`;
  const headers = { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": secret };
  const probe = await fetch(target, { method: "POST", headers, body: "{}", signal: AbortSignal.timeout(10000), redirect: "error" });
  if (!probe.ok) throw new Error("local");
  console.log("Local reply listener connected. Keep npm run dev running in another terminal. Press Ctrl+C to stop before registering the production webhook.");
  let offset;
  while (!stop.signal.aborted) {
    try {
      const updates = await telegram("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] });
      for (const update of updates) {
        const result = await fetch(target, { method: "POST", headers, body: JSON.stringify(update), signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10000)]), redirect: "error" });
        if (!result.ok) throw new Error("local");
        offset = update.update_id + 1;
      }
    } catch {
      if (stop.signal.aborted) break;
      console.error("Reply connection interrupted. Retrying in 5 seconds; check your dev server and avoid running multiple listeners.");
      await delay(5000, undefined, { signal: stop.signal }).catch(() => {});
    }
  }
}
main().catch(() => {
  if (!stop.signal.aborted) { console.error("Could not start the reply listener. Check Telegram settings and your running local server."); process.exitCode = 1; }
});
