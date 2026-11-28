const topics: Record<string, string> = { project: "Project & collaboration", opportunity: "Work opportunity", mentorship: "Mentorship & community", other: "General enquiry" };

export function createEmailDraft(recipient: string, name: string, topic: string, message: string) {
  const subject = `[Website enquiry] ${topics[topic] || topics.other}`;
  const body = [message.trim(), name.trim()].filter(Boolean).join("\n\n");
  const gmail = new URL("https://mail.google.com/mail/");
  for (const [key, value] of Object.entries({ view: "cm", fs: "1", to: recipient, su: subject, body })) gmail.searchParams.set(key, value);
  const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;
  const outlook = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(recipient)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, gmail: gmail.toString(), outlook, mailto, copy: `To: ${recipient}\nSubject: ${subject}\n\n${body}` };
}
