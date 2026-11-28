export const validEmail = value => typeof value === "string" && value.length <= 200 && /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(value);

export function emailAddresses() {
  return {
    fromName: process.env.CONTACT_EMAIL_FROM_NAME?.trim() || "ChheaCoder",
    from: process.env.CONTACT_EMAIL_FROM || process.env.SMTP_USER || "",
    to: process.env.CONTACT_EMAIL_TO || "chheadeveloper@gmail.com",
  };
}
export function emailConfigured() {
  const { fromName, from, to } = emailAddresses();
  return process.env.EMAIL_ENABLED === "true" && Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD?.trim() && ["465", "587"].includes(process.env.SMTP_PORT || "465") && validEmail(from) && validEmail(to) && fromName.length <= 80 && !/[\r\n]/.test(fromName));
}
export function smtpOptions() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  return {
    host, port, secure: port === 465, requireTLS: true,
    auth: { user: process.env.SMTP_USER || "", pass: host === "smtp.gmail.com" ? (process.env.SMTP_PASSWORD || "").replace(/\s/g, "") : process.env.SMTP_PASSWORD || "" },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    dnsTimeout: 10000, disableFileAccess: true, disableUrlAccess: true,
    logger: false, debug: false,
  };
}
