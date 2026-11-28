import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import ts from "typescript";

// Compile the real handlers for Node tests. Only framework import resolution and
// the build-time server-only sentinel change; all request/storage logic is real.
const require = createRequire(import.meta.url);
const nodemailer = (await import(pathToFileURL(require.resolve("nodemailer")).href)).default;
const directory = mkdtempSync(join(tmpdir(), "chhea-routes-test-"));
const originalFetch = globalThis.fetch;
const originalTransport = nodemailer.createTransport;
const variables = { CHAT_ENABLED: "true", TELEGRAM_BOT_TOKEN: "test-placeholder", TELEGRAM_OWNER_CHAT_ID: "12345", TELEGRAM_WEBHOOK_SECRET: "a".repeat(64), CONTACT_SITE_ORIGIN: "https://portfolio.example", CHAT_DB_PATH: join(directory, "chat.sqlite"), CHAT_TRUST_PROXY: "true", NODE_ENV: "production" };
Object.assign(variables, { EMAIL_ENABLED: "true", SMTP_HOST: "smtp.example.com", SMTP_PORT: "465", SMTP_USER: "owner@example.com", SMTP_PASSWORD: "test-only-password", CONTACT_EMAIL_FROM: "owner@example.com", CONTACT_EMAIL_FROM_NAME: "ChheaCoder", CONTACT_EMAIL_TO: "inbox@example.com" });
const oldEnv = Object.fromEntries(Object.keys(variables).map(key => [key, process.env[key]]));
let contact, webhook, server, emailRoute, NextRequest, calls, mailCalls;
before(async () => {
  Object.assign(process.env, variables);
  const sources = { "chat-store": "src/lib/chat-store.ts", "contact-server": "src/lib/contact-server.ts", "email-server": "src/lib/email-server.ts", "email-config": "src/lib/email-config.mjs", email: "src/app/api/contact/email/route.ts", contact: "src/app/api/contact/route.ts", webhook: "src/app/api/telegram/webhook/route.ts" };
  for (const [name, source] of Object.entries(sources)) {
    const code = readFileSync(source, "utf8")
      .replace('import "server-only";', "")
      .replaceAll('"./chat-store"', '"./chat-store.mjs"')
      .replaceAll('"@/lib/contact-server"', '"./contact-server.mjs"')
      .replaceAll('"@/lib/email-server"', '"./email-server.mjs"')
      .replaceAll('"@/lib/email-config.mjs"', '"./email-config.mjs"')
      .replaceAll('"nodemailer"', JSON.stringify(pathToFileURL(require.resolve("nodemailer")).href))
      .replaceAll('"next/server"', JSON.stringify(pathToFileURL(require.resolve("next/server")).href));
    writeFileSync(join(directory, `${name}.mjs`), ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText);
  }
  ({ NextRequest } = await import(pathToFileURL(require.resolve("next/server")).href));
  server = await import(pathToFileURL(join(directory, "contact-server.mjs")).href);
  contact = await import(pathToFileURL(join(directory, "contact.mjs")).href);
  webhook = await import(pathToFileURL(join(directory, "webhook.mjs")).href);
  emailRoute = await import(pathToFileURL(join(directory, "email.mjs")).href);
});
beforeEach(() => {
  Object.assign(process.env, variables);
  server.store().db.exec("DELETE FROM messages; DELETE FROM limits; DELETE FROM email_requests;");
  calls = [];
  mailCalls = [];
  nodemailer.createTransport = () => ({ sendMail: async mail => { mailCalls.push(mail); return { accepted: ["inbox@example.com"], rejected: [] }; }, close() {} });
  globalThis.fetch = async (url, options) => {
    calls.push(JSON.parse(options.body));
    return Response.json({ ok: true, result: { message_id: 900 + calls.length } });
  };
});
after(() => {
  globalThis.fetch = originalFetch;
  nodemailer.createTransport = originalTransport;
  globalThis.contactStore?.db.close();
  delete globalThis.contactStore;
  for (const [key, value] of Object.entries(oldEnv)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  rmSync(directory, { recursive: true, force: true });
});

const token = "b".repeat(64);
const body = { name: "Visitor", email: "visitor@example.com", topic: "project", message: "Build a portfolio", requestId: "12345678-1234-1234-1234-123456789012", consent: true, website: "" };
function request(data = body, extraHeaders = {}) {
  return new NextRequest("https://portfolio.example/api/contact", { method: "POST", headers: { origin: "https://portfolio.example", cookie: `chhea_contact=${token}`, "content-type": "application/json", "x-real-ip": "192.0.2.1", ...extraHeaders }, body: JSON.stringify(data) });
}
function callback(data, secret = variables.TELEGRAM_WEBHOOK_SECRET) {
  return new Request("https://portfolio.example/api/telegram/webhook", { method: "POST", headers: { "x-telegram-bot-api-secret-token": secret }, body: JSON.stringify(data) });
}

test("session is private, cache-disabled and returns only its own messages", async () => {
  const response = await contact.GET(new NextRequest("https://portfolio.example/api/contact"));
  assert.match(response.headers.get("set-cookie"), /HttpOnly/);
  assert.match(response.headers.get("set-cookie"), /Secure/);
  assert.match(response.headers.get("set-cookie"), /SameSite=strict/i);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await response.json(), { available: true, messages: [] });
});

test("send and owner reply complete the round trip without leaking another visitor's history", async () => {
  const response = await contact.POST(request());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, "sent");
  assert.equal(calls[0].chat_id, "12345");
  assert.match(calls[0].text, /visitor@example.com/);
  assert.equal(calls[0].parse_mode, "HTML");
  assert.equal(calls[0].reply_markup.force_reply, true);
  assert.match(calls[0].text, /🚀 Project &amp; collaboration/);
  const update = { update_id: 700, message: { message_id: 902, text: "Let's discuss your project", chat: { id: 12345, type: "private" }, from: { id: 12345 }, reply_to_message: { message_id: 901 } } };
  assert.equal((await webhook.POST(callback(update))).status, 200);
  await webhook.POST(callback(update));
  const own = await contact.GET(new NextRequest("https://portfolio.example/api/contact", { headers: { cookie: `chhea_contact=${token}` } }));
  const messages = (await own.json()).messages;
  assert.equal(messages.length, 2);
  assert.equal(messages[1].text, "Let's discuss your project");
  assert.equal(messages[1].telegram_id, undefined);
  const stranger = await contact.GET(new NextRequest("https://portfolio.example/api/contact", { headers: { cookie: `chhea_contact=${"c".repeat(64)}` } }));
  assert.deepEqual((await stranger.json()).messages, []);
});

test("visitor text cannot inject Telegram formatting or break the quoted message", async () => {
  const response = await contact.POST(request({ ...body, name: '<b>Visitor & friend</b>', email: 'visitor&friend@example.com', topic: 'mentorship', message: '</blockquote><b>Fake notice</b> & "hello"\nសួស្តី' }));
  assert.equal(response.status, 200);
  const html = calls[0].text;
  assert.ok(html.includes('&lt;b&gt;Visitor &amp; friend&lt;/b&gt;'));
  assert.ok(html.includes('visitor&amp;friend@example.com'));
  assert.ok(html.includes('🎓 Mentorship &amp; community'));
  assert.ok(html.includes('&lt;/blockquote&gt;&lt;b&gt;Fake notice&lt;/b&gt; &amp; &quot;hello&quot;\nសួស្តី'));
  assert.equal((html.match(/<blockquote>/g) || []).length, 1);
  assert.equal((html.match(/<\/blockquote>/g) || []).length, 1);
});

test("wrong origin, missing session, invalid consent and oversized input never reach Telegram", async () => {
  assert.equal((await contact.POST(request(body, { origin: "https://attacker.example" }))).status, 403);
  assert.equal((await contact.POST(request(body, { cookie: "" }))).status, 401);
  assert.equal((await contact.POST(request({ ...body, consent: false }))).status, 400);
  assert.equal((await contact.POST(request({ ...body, website: "spam.example" }))).status, 400);
  assert.equal((await contact.POST(request({ ...body, name: "Fake\nName" }))).status, 400);
  assert.equal((await contact.POST(request({ ...body, message: "x".repeat(17000) }))).status, 400);
  assert.equal(calls.length, 0);
});

test("webhook requires both a valid secret and the owner's private account", async () => {
  await contact.POST(request());
  const update = { update_id: 1, message: { message_id: 902, text: "Injected", chat: { id: 12345, type: "private" }, from: { id: 54321 }, reply_to_message: { message_id: 901 } } };
  assert.equal((await webhook.POST(callback(update, "wrong"))).status, 401);
  assert.equal((await webhook.POST(callback(update))).status, 200);
  update.message.from.id = 12345;
  update.message.chat.type = "group";
  await webhook.POST(callback(update));
  assert.equal(server.store().list(server.hash(token)).length, 1);
});

test("unconfirmed delivery does not claim success or resend on retry", async () => {
  let attempts = 0;
  globalThis.fetch = async () => { attempts++; throw new Error("network error containing secret URL"); };
  const failed = await contact.POST(request());
  assert.equal(failed.status, 502);
  const data = await failed.json();
  assert.equal(data.error, "delivery");
  assert.equal(data.messages[0].status, "uncertain");
  assert.ok(!JSON.stringify(data).includes("secret URL"));
  const retry = await contact.POST(request());
  assert.equal((await retry.json()).status, "uncertain");
  assert.equal(attempts, 1);
});

test("long Khmer replies with a quoted enquiry fit the authenticated webhook body limit", async () => {
  await contact.POST(request());
  const text = "ក".repeat(4000);
  const update = { update_id: 701, message: { message_id: 902, text, chat: { id: 12345, type: "private" }, from: { id: 12345 }, reply_to_message: { message_id: 901, text: "ក".repeat(2000) } } };
  assert.ok(Buffer.byteLength(JSON.stringify(update)) > 16384);
  assert.equal((await webhook.POST(callback(update))).status, 200);
  assert.equal(server.store().list(server.hash(token))[1].text, text);
});

test("disabled configuration exposes no history and cannot send", async () => {
  process.env.CHAT_ENABLED = "false";
  assert.deepEqual(await (await contact.GET(new NextRequest("https://portfolio.example/api/contact"))).json(), { available: false, messages: [] });
  assert.equal((await contact.POST(request())).status, 503);
  assert.equal((await webhook.POST(callback({}))).status, 503);
  assert.equal(calls.length, 0);
});

test("email sends only to the configured inbox, escapes HTML and replies to the visitor", async () => {
  process.env.CHAT_ENABLED = "false";
  const init = emailRoute.GET(new NextRequest("https://portfolio.example/api/contact/email"));
  assert.deepEqual(await init.json(), { available: true });
  assert.match(init.headers.get("set-cookie"), /HttpOnly/);
  const response = await emailRoute.POST(request({ ...body, message: '<script>alert("x")</script>\nHello & សួស្តី', to: "attacker@example.com" }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, "sent");
  assert.equal(mailCalls.length, 1);
  assert.equal(mailCalls[0].to, "inbox@example.com");
  assert.equal(mailCalls[0].from.address, "owner@example.com");
  assert.equal(mailCalls[0].from.name, "ChheaCoder");
  assert.equal(mailCalls[0].replyTo.address, body.email);
  assert.ok(mailCalls[0].html.includes('to=visitor%40example.com&amp;su='));
  assert.ok(mailCalls[0].html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;<br>Hello &amp; សួស្តី'));
  assert.ok(!mailCalls[0].html.includes('<script>'));
  assert.equal(calls.length, 0);
});

test("email retries are idempotent and cannot reuse another visitor's request", async () => {
  await emailRoute.POST(request());
  assert.equal((await (await emailRoute.POST(request())).json()).status, "sent");
  assert.equal(mailCalls.length, 1);
  assert.equal((await emailRoute.POST(request({ ...body, email: "changed@example.com" }))).status, 409);
  assert.equal((await emailRoute.POST(request(body, { cookie: `chhea_contact=${"d".repeat(64)}` }))).status, 409);
});

test("email accepts the current form without an autofill-sensitive hidden field", async () => {
  const enquiry = { name: "Chhouy Chhea", email: "visitor@example.com", message: "Mentorship enquiry", topic: "mentorship", consent: true, requestId: "12345678-1234-1234-1234-123456789012" };
  const response = await emailRoute.POST(request(enquiry));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "sent" });
  assert.equal(mailCalls.length, 1);
  assert.equal(mailCalls[0].replyTo.address, enquiry.email);
  assert.equal((await emailRoute.POST(request(enquiry))).status, 200);
  assert.equal(mailCalls.length, 1);
});

test("generated email headers route Gmail replies to the visitor's address", async () => {
  process.env.CONTACT_EMAIL_FROM = "no-reply@chheacoder.pro";
  process.env.SMTP_HOST = "smtp.resend.com";
  let raw = "";
  nodemailer.createTransport = () => {
    const transport = originalTransport({ streamTransport: true, buffer: true, newline: "unix" });
    return {
      sendMail: async mail => {
        const result = await transport.sendMail(mail);
        raw = result.message.toString("utf8");
        return { accepted: ["inbox@example.com"], rejected: [] };
      },
      close: () => transport.close(),
    };
  };
  const response = await emailRoute.POST(request({ ...body, name: "Chhea Learning", email: "chhealearning@gmail.com" }));
  assert.equal(response.status, 200);
  assert.match(raw, /^From: ChheaCoder <no-reply@chheacoder.pro>\r?$/m);
  assert.match(raw, /^Reply-To: Chhea Learning <chhealearning@gmail.com>\r?$/m);
  assert.match(raw, /^To: inbox@example.com\r?$/m);
});

test("email rejects cross-site requests, header injection, missing consent and oversized input", async () => {
  assert.equal((await emailRoute.POST(request(body, { origin: "https://attacker.example" }))).status, 403);
  assert.equal((await emailRoute.POST(request(body, { cookie: "" }))).status, 401);
  assert.equal((await emailRoute.POST(request({ ...body, name: "Eve\r\nBcc: bad@example.com" }))).status, 400);
  assert.equal((await emailRoute.POST(request({ ...body, email: "one@example.com,two@example.com" }))).status, 400);
  assert.equal((await emailRoute.POST(request({ ...body, consent: false }))).status, 400);
  assert.equal((await emailRoute.POST(request({ ...body, website: "spam" }))).status, 400);
  assert.equal((await emailRoute.POST(request({ ...body, message: "a".repeat(17000) }))).status, 400);
  assert.equal(mailCalls.length, 0);
});

test("email failures stay unconfirmed without exposing credentials or resending", async () => {
  let attempts = 0;
  nodemailer.createTransport = () => ({ sendMail: async () => { attempts++; throw new Error("private SMTP password"); }, close() {} });
  const response = await emailRoute.POST(request());
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: "delivery", status: "uncertain" });
  assert.equal((await (await emailRoute.POST(request())).json()).status, "uncertain");
  assert.equal(attempts, 1);
});

test("email validation identifies invalid fields without blaming valid reply details", async () => {
  for (const [field, value] of Object.entries({ name: " ", email: "invalid", message: "", topic: "unknown", requestId: "invalid", consent: false })) {
    const response = await emailRoute.POST(request({ ...body, [field]: value }));
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid", fields: [field] });
  }
  const autofilledTrap = await emailRoute.POST(request({ ...body, website: "autofilled value" }));
  assert.equal(autofilledTrap.status, 400);
  assert.deepEqual(await autofilledTrap.json(), { error: "verification" });
  assert.equal(mailCalls.length, 0);
});

test("email rate limits repeated messages and reports missing configuration honestly", async () => {
  for (let i = 0; i < 3; i++) await emailRoute.POST(request({ ...body, requestId: `12345678-1234-1234-1234-12345678901${i}` }));
  assert.equal((await emailRoute.POST(request({ ...body, requestId: "12345678-1234-1234-1234-123456789019" }))).status, 429);
  assert.equal(mailCalls.length, 3);
  process.env.SMTP_PASSWORD = "";
  assert.deepEqual(await emailRoute.GET(new NextRequest("https://portfolio.example/api/contact/email")).json(), { available: false });
  assert.equal((await emailRoute.POST(request())).status, 503);
});
