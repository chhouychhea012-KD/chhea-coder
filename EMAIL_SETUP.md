# Email contact options

Visitors can choose their own email app or send directly from the website:

1. Click **Send an Email** or **Prefer email?**.
2. Write a message, choose a topic, and optionally add a name.
3. Click **Prepare email** to review the complete draft.
4. Choose **Continue in Gmail**, expand **Use another email app**, or select **Send from this website**.
5. In an email app, review the From address and click **Send**. For website sending, enter a name and reply email, accept the consent checkbox, and click **Send message now**.

Email-app options send from the visitor's own account to `chheadeveloper@gmail.com`. The website cannot confirm that an email app sent the draft. Website sending uses the configured ChheaCoder sender, with the visitor's address in Reply-To; clicking Reply answers the visitor. A website success confirmation means the SMTP server accepted the message, not that inbox placement is guaranteed.

## Account and app behavior

Gmail may request sign-in. If multiple accounts are signed in, the visitor must select the correct sending account in Gmail. The website does not collect passwords or request mailbox access, and does not choose or impersonate a sender address.

Other email apps open through a `mailto:` link and require a configured handler. Some apps limit long URLs or do not preserve compose fields through sign-in. **Copy email draft** copies the recipient, subject and full message for pasting manually. The preview also supports manual selection if clipboard access is unavailable. Drafts remain in component memory while editing or closing/reopening the dialog, and are lost on page reload.

The website cannot detect whether an external email app opened. After clicking **Open default email app**, it shows fallback guidance without claiming success or failure. On Windows, configure an installed email app under Settings → Apps → Default apps → MAILTO, or choose a browser option instead. Outlook.com is for personal Microsoft accounts and may request sign-in. If a provider drops the draft after sign-in, use the copy fallback.

The draft is passed to the selected email provider only when its link is clicked. Provider links open in a separate tab with `noopener` and `noreferrer`. Website sending posts the visitor's details and message to `/api/contact/email` only on submission, using a session cookie, same-origin checks, validation, consent and server rate limits. The email form has no hidden text honeypot: autofill could populate it and reject legitimate visitors. Rechecking an interrupted send reuses the request ID to prevent duplicate sends. Uncertain delivery is reported honestly.

## Deployment

Email-app options need no SMTP credentials. For website sending, configure private server environment variables from `.env.example`: `EMAIL_ENABLED=true`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `CONTACT_EMAIL_FROM`, `CONTACT_EMAIL_FROM_NAME`, and `CONTACT_EMAIL_TO`. Gmail requires an app password. Keep secrets out of Git. Run `npm run email:check`, then build and restart the service. Set `CONTACT_SITE_ORIGIN` to the exact public origin. This endpoint also requires Node 22.13+ or 24+ and persistent SQLite storage, like chat. Without valid SMTP configuration, the form offers email-app alternatives.

Telegram chat is independent and still requires its bot configuration and production webhook or local listener. See [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md).

## Sender identity

The website sends from a configured authenticated sender and sets the visitor as Reply-To. It does **not** impersonate the visitor's own account. Gmail can display these owner-to-owner notifications as “me”; the subject and message identify the visitor, and Reply targets their supplied address. Reply addresses are supplied by visitors and are not verified. Email replies stay in email, separately from Telegram website chat.

## Verification

Run `npm run test:chat`, `npm run typecheck`, `npm run lint`, and `npm run build`. Browser checks should verify draft content, recipient, topic, Unicode text, editing, keyboard navigation and the provider links. For an actual delivery test, send from a separate email account in Gmail and reply from Chhea's inbox. Opening the composer alone is not a delivery test.
