import nextEnv from "@next/env";
import nodemailer from "nodemailer";
import { emailAddresses, emailConfigured, smtpOptions } from "../src/lib/email-config.mjs";
nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
if (!emailConfigured()) {
  console.error("Email is not configured. Check EMAIL_ENABLED and the SMTP settings in your private env file.");
  process.exitCode = 1;
} else {
  const transport = nodemailer.createTransport(smtpOptions());
  try {
    await transport.verify();
    const { fromName, from, to } = emailAddresses();
    console.log("SMTP connection and authentication passed. No email was sent.");
    console.log(`Configured sender: ${fromName} <${from}>`);
    console.log(`Enquiries go to: ${to}. Replies go to the visitor's address.`);
    console.log("SMTP authentication alone does not confirm permission to use a custom From address. Verify the domain with the provider and inspect a delivered test email.");
  }
  catch { console.error("SMTP verification failed. Check the app password, account, host, port and network. No credentials were logged."); process.exitCode = 1; }
  finally { transport.close(); }
}
