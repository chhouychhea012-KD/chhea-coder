# Website conversations through Telegram

Visitors use **Let's talk → Your conversation** to send an enquiry. The bot forwards their name, email, topic and message to your private Telegram chat. In Telegram, use **Reply on the enquiry message** and send text; your reply appears in that visitor's browser, usually within eight seconds while the page is visible. Use Reply on the relevant message every time, including follow-ups. Other people messaging the bot cannot answer website conversations.

This is a personal contact inbox. It does not generate AI answers, support attachments, or promise an immediate response. The separate [email contact form](./EMAIL_SETUP.md) sends email enquiries; Telegram chat and email replies remain separate conversations. The visitor's browser cookie is their conversation access key. Clearing cookies, using another device, or expiry removes that browser's access. Website messages expire after 30 days; Telegram copies remain in your private Telegram history until you delete them.

## 1. Replace the exposed token

In **@BotFather**, revoke the token shared in the chat and generate a replacement for **@ChheaCoder_bot**. Keep it only in server environment variables or a Git-ignored env file. Never use a `NEXT_PUBLIC_` prefix for bot credentials. Do not paste the replacement into chat or commit it.

Create `.env.local` for local development, or edit `.env.production` on EC2. Copy the variable names from `.env.example`; do not overwrite an existing env file. Set `TELEGRAM_BOT_TOKEN` to the replacement. Use Node **22.13+ or 24+** for the built-in SQLite storage and test runner.

## 2. Identify your own private chat

Open [ChheaCoder_bot](https://t.me/ChheaCoder_bot) **from your personal Telegram account** and press **Start**. Then run locally:

```powershell
npm run telegram:setup -- discover
```

Select your own account from the output and put its numeric ID in `TELEGRAM_OWNER_CHAT_ID`. This is your private user/chat ID, **not the bot ID**. Discovery does not auto-select an account, remove an existing webhook, or consume updates with an offset.

Generate an independent webhook secret, then copy the output into `TELEGRAM_WEBHOOK_SECRET` locally and on the server:

```powershell
npm run telegram:setup -- secret
```

## 3. Configure and deploy the server

On EC2, configure these server variables:

```dotenv
CHAT_ENABLED=true
TELEGRAM_BOT_TOKEN=your_replacement_token
TELEGRAM_OWNER_CHAT_ID=your_personal_numeric_id
TELEGRAM_WEBHOOK_SECRET=your_generated_secret
CONTACT_SITE_ORIGIN=https://chheacoder.pro
CHAT_DB_PATH=/var/www/html/chhea-coder/.data/contact.sqlite
CHAT_TRUST_PROXY=true
```

Use `CHAT_TRUST_PROXY=true` only when Nginx overwrites `X-Real-IP` and port 3000 is inaccessible from the public internet, as in [DEPLOYMENT.md](./DEPLOYMENT.md). Otherwise leave it false; send limits will be shared across visitors. The app also limits sends per conversation and globally, validates requests, checks their origin, and rejects unauthenticated Telegram callbacks. This reduces abuse but is not a replacement for a proxy/WAF rate limit during a sustained attack.

Run a **single Node instance on persistent storage**. The process must be able to write `.data`; keep that directory private and outside Nginx static serving. Do not deploy this SQLite setup on ephemeral/serverless storage or multiple replicas. Protect the database and its WAL files like contact details. Use SQLite's backup facilities for consistent backups, and retain backups no longer than needed. Expired website messages are deleted during API activity; arrange scheduled cleanup if the application is shut down or idle for long periods. Do not enable SQL/fetch debug logging that could expose message contents or bot URLs.

Build and restart using the existing deployment procedure, then register the webhook **on the server**:

```bash
npm ci
npm run test:chat
npm run lint
npm run build
pm2 reload chhea-coder --update-env
NODE_ENV=production npm run telegram:setup -- register
NODE_ENV=production npm run telegram:setup -- check
```

The registration command checks the deployed HTTPS handler before setting the webhook. It refuses to replace a different existing integration. Keep this bot dedicated to the portfolio. If env variables change, restart the server. `.env.local` takes precedence over `.env.production`; avoid conflicting files on EC2.

For local UI development, leave `CHAT_ENABLED=false` to show the email fallback. To test a real conversation locally, set the credentials and `CHAT_ENABLED=true`, and use `CONTACT_SITE_ORIGIN=http://localhost:3000`. Run `npm run dev` in one terminal and `npm run telegram:listen` in a second terminal. The listener pulls Telegram updates and forwards them to the same authenticated local handler, allowing replies without exposing localhost to the internet. It requires Node 22.13+ or 24+ and refuses to run if the bot already has a production webhook. Run only one listener, stop it before registering a production webhook, and never use a local test server while relying on the bot for production enquiries.

## 4. Verify the complete conversation

1. Open the production contact page and send a short test enquiry with consent checked.
2. Confirm it arrives in your private bot chat with the right name, email and topic.
3. Use **Reply** on that enquiry and send a text response.
4. Confirm the response appears on the website. Reload the page to verify history persists.
5. Open a separate private browser session and confirm it cannot see the first conversation.

Delivery is marked confirmed only after Telegram accepts the message. If the network times out, the website says delivery is unconfirmed and retains the request ID so retrying the unchanged message will not send a duplicate. Use email if delivery stays unconfirmed. Messages stored locally without a confirmed Telegram message ID cannot receive routed replies; keep the email address as a fallback.

## Bot profile text

Suggested **About** text in BotFather:

> Chhea Chhouy's contact inbox for web projects, collaboration and developer community conversations.

Suggested **Description**:

> Connect with Chhea Chhouy, a full-stack developer in Cambodia. Share a project, work opportunity or mentorship question through chheacoder.pro. Website enquiries reach Chhea here, and his replies return to your website conversation.

Manage the profile photo and these descriptions with BotFather. No profile settings are changed automatically by setup.

Reference: [Telegram Bot API — webhooks and messages](https://core.telegram.org/bots/api).
