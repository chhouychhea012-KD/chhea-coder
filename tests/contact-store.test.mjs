import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ChatStore } from "../src/lib/chat-store.ts";

test("replies reach only the original visitor and webhook retries do not duplicate them", () => {
  const db = new ChatStore(":memory:");
  try {
    const a = db.reserve("alice", "request-a", "Build a website", "ip-a");
    const b = db.reserve("bob", "request-b", "Mentorship", "ip-b");
    db.delivered(a.id, 10); db.delivered(b.id, 20);
    assert.equal(db.reply(100, 10, 11, "Happy to help Alice"), true);
    assert.equal(db.reply(100, 10, 11, "Happy to help Alice"), true);
    assert.equal(db.reply(101, 999, 12, "Unrelated message"), false);
    assert.deepEqual(db.list("alice").map(m => m.text), ["Build a website", "Happy to help Alice"]);
    assert.deepEqual(db.list("bob").map(m => m.text), ["Mentorship"]);
    assert.deepEqual(db.list("unknown"), []);
    assert.equal(db.reply(102, 11, 13, "One more detail"), true);
    assert.equal(db.list("alice").length, 3);
  } finally { db.db.close(); }
});

test("retries reuse the reservation and cannot cross sessions or change content", () => {
  const db = new ChatStore(":memory:");
  try {
    const first = db.reserve("alice", "request-a", "Hello", "ip-a");
    db.uncertain(first.id);
    const retry = db.reserve("alice", "request-a", "Hello", "ip-a");
    assert.equal(retry.fresh, false);
    assert.equal(retry.status, "uncertain");
    assert.equal(retry.id, first.id);
    assert.throws(() => db.reserve("bob", "request-a", "Hello", "ip-b"), /conflict/);
    assert.throws(() => db.reserve("alice", "request-a", "Different", "ip-a"), /conflict/);
    assert.equal(db.list("alice").length, 1);
  } finally { db.db.close(); }
});

test("rate limits survive rejected sends and reset at the window boundary", () => {
  const db = new ChatStore(":memory:");
  try {
    for (let i = 0; i < 5; i++) db.reserve("alice", `a-${i}`, "Hello", "ip-a");
    assert.throws(() => db.reserve("alice", "a-6", "Hello", "ip-a"), /limited/);
    assert.throws(() => db.reserve("alice", "a-7", "Hello", "ip-a"), /limited/);
    assert.equal(db.list("alice").length, 5);
    assert.equal(db.limit("clock", 1, 100, 1000), true);
    assert.equal(db.limit("clock", 1, 100, 1099), false);
    assert.equal(db.limit("clock", 1, 100, 1100), true);
    for (let i = 0; i < 20; i++) db.reserve(`person-${i}`, `ip-${i}`, "Hello", "shared-ip");
    assert.throws(() => db.reserve("new-session", "ip-21", "Hello", "shared-ip"), /limited/);
  } finally { db.db.close(); }
});

test("expired messages are removed and abandoned sends are marked uncertain", () => {
  const db = new ChatStore(":memory:");
  try {
    db.reserve("alice", "a", "Hello", "ip");
    const created = db.list("alice")[0].created;
    db.clean(created + 60001);
    assert.equal(db.list("alice")[0].status, "uncertain");
    db.clean(created + 30 * 86400000 + 1);
    assert.deepEqual(db.list("alice"), []);
  } finally { db.db.close(); }
});

test("conversations and Telegram routing survive process restarts", () => {
  const directory = mkdtempSync(join(tmpdir(), "chhea-chat-test-"));
  let db;
  try {
    db = new ChatStore(join(directory, "chat.sqlite"));
    const message = db.reserve("alice", "persistent", "Hello", "ip");
    db.delivered(message.id, 50);
    db.db.close();
    db = new ChatStore(join(directory, "chat.sqlite"));
    assert.equal(db.reply(60, 50, 51, "After restart"), true);
    assert.equal(db.list("alice").length, 2);
  } finally { db?.db.close(); rmSync(directory, { recursive: true, force: true }); }
});
