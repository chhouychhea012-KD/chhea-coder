import test from "node:test";
import assert from "node:assert/strict";
import { createEmailDraft } from "../src/lib/email-draft.ts";

test("Gmail and email-app drafts preserve Unicode and keep user content out of headers", () => {
  const text = 'សួស្តី & hello? #idea + 100%\n&bcc=someone@example.com';
  const draft = createEmailDraft("chheadeveloper@gmail.com", "Chhea Learning", "project", text);
  const gmail = new URL(draft.gmail);
  assert.equal(gmail.origin, "https://mail.google.com");
  assert.equal(gmail.searchParams.get("to"), "chheadeveloper@gmail.com");
  assert.equal(gmail.searchParams.get("body"), `${text}\n\nChhea Learning`);
  assert.equal(gmail.searchParams.get("bcc"), null);
  assert.equal(gmail.searchParams.get("from"), null);
  const outlook = new URL(draft.outlook);
  assert.equal(outlook.origin, "https://outlook.live.com");
  assert.equal(outlook.searchParams.get("to"), "chheadeveloper@gmail.com");
  assert.equal(outlook.searchParams.get("subject"), draft.subject);
  assert.equal(outlook.searchParams.get("body"), `${text}\n\nChhea Learning`);
  assert.equal(outlook.searchParams.get("bcc"), null);
  assert.equal(outlook.searchParams.get("from"), null);
  const mailto = new URL(draft.mailto);
  assert.equal(decodeURIComponent(mailto.pathname), "chheadeveloper@gmail.com");
  assert.equal(mailto.searchParams.get("subject"), draft.subject);
  assert.equal(mailto.searchParams.get("body"), `${text}\n\nChhea Learning`.replace(/\n/g, "\r\n"));
  assert.equal(mailto.searchParams.get("bcc"), null);
  assert.ok(draft.copy.includes(text));
});

test("drafts omit an empty signature and preserve long messages for copy fallback", () => {
  const draft = createEmailDraft("chheadeveloper@gmail.com", "   ", "unknown", "ក".repeat(2000));
  assert.equal(draft.subject, "[Website enquiry] General enquiry");
  assert.equal(new URL(draft.gmail).searchParams.get("body"), "ក".repeat(2000));
  assert.ok(draft.copy.endsWith("ក".repeat(2000)));
});
