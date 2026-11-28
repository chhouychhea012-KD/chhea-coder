import "server-only";
import nodemailer from "nodemailer";
import { emailAddresses, smtpOptions } from "./email-config.mjs";

const topics: Record<string, string> = { project: "Project & collaboration", opportunity: "Work opportunity", mentorship: "Mentorship & community", other: "General enquiry" };
const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export async function sendContactEmail(enquiry: { name: string; email: string; topic: string; message: string; requestId: string }) {
  const transport = nodemailer.createTransport(smtpOptions());
  const { fromName, from, to } = emailAddresses();
  const topic = topics[enquiry.topic] || topics.other;
  const subject = `[Website enquiry] ${enquiry.name} — ${topic}`;
  const replyUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(enquiry.email)}&su=${encodeURIComponent(`Re: ${subject}`)}`;
  try {
    const result = await transport.sendMail({
      // The brand uses an authorized sender. Visitor identity stays in the subject,
      // message body and Reply-To, so replies still reach the visitor.
      from: { name: fromName, address: from }, to,
      replyTo: { name: enquiry.name, address: enquiry.email },
      subject,
      messageId: `<contact-${enquiry.requestId}@${from.split("@")[1]}>`,
      text: `CHHEA CODER — Website enquiry\n\nVisitor: ${enquiry.name}\nReply to: ${enquiry.email}\nTopic: ${topic}\n\n${enquiry.message}\n\nClick Reply in your email app to answer ${enquiry.email}.\nOr compose in Gmail: ${replyUrl}\n\nSent by your website on behalf of the visitor. The reply address was supplied by the visitor. Email replies are not displayed in website chat.`,
      html: `<div style="background:#f3f5fb;padding:28px 12px;font-family:Arial,sans-serif;color:#18233e"><div style="max-width:580px;margin:auto;background:#fff;border:1px solid #e3e8f3;border-radius:16px;overflow:hidden"><div style="padding:28px;background:#182b60;color:#fff"><div style="font-size:11px;letter-spacing:2px;color:#c3d0ff">CHHEA CODER · CONTACT INBOX</div><h1 style="font-size:24px;margin:14px 0 0">New website enquiry</h1></div><div style="padding:28px"><p style="color:#4564ce;font-size:13px;margin:0 0 20px">${escapeHtml(topic)}</p><p style="line-height:1.7"><span style="font-size:11px;color:#5e6b85">VISITOR</span><br><strong>${escapeHtml(enquiry.name)}</strong><br><span style="font-size:12px;color:#5e6b85">Reply to:</span> ${escapeHtml(enquiry.email)}</p><h2 style="font-size:12px;color:#5e6b85;margin-top:26px">MESSAGE</h2><div style="background:#f4f6fc;border-left:3px solid #7891f5;padding:18px;line-height:1.8;overflow-wrap:anywhere">${escapeHtml(enquiry.message).replace(/\r?\n/g, "<br>")}</div><p style="font-size:12px;color:#5e6b85;line-height:1.7;margin:24px 0 0">Click <strong>Reply</strong> in Gmail to answer <strong>${escapeHtml(enquiry.email)}</strong>.<br><br><a href="${escapeHtml(replyUrl)}" style="display:inline-block;padding:12px 20px;background:#365ce6;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold">Reply to visitor in Gmail →</a><br><br>Sent by your website on behalf of the visitor. The reply address was supplied by the visitor.<br>Email replies stay in email; website chat is a separate conversation.</p></div></div></div>`,
    });
    if (!result.accepted?.length || result.rejected?.length) throw new Error("delivery");
  } catch { throw new Error("delivery"); }
  finally { transport.close(); }
}
