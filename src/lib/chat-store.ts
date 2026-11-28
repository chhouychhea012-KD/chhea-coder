import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export type ChatMessage = { id: number; role: "visitor" | "owner"; text: string; status: string; created: number };
export class ChatStore {
  db: DatabaseSync;
  constructor(path: string) {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY, session TEXT NOT NULL, request_id TEXT UNIQUE,
        role TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL,
        created INTEGER NOT NULL, telegram_id INTEGER UNIQUE, update_id INTEGER UNIQUE);
      CREATE INDEX IF NOT EXISTS messages_session ON messages(session, id);
      CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS email_requests (request_id TEXT PRIMARY KEY, session TEXT NOT NULL,
        fingerprint TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL);`);
  }
  clean(now = Date.now()) {
    this.db.prepare("DELETE FROM messages WHERE created < ?").run(now - 30 * 86400000);
    this.db.prepare("DELETE FROM limits WHERE expires < ?").run(now);
    this.db.prepare("DELETE FROM email_requests WHERE created < ?").run(now - 30 * 86400000);
    this.db.prepare("UPDATE email_requests SET status='uncertain' WHERE status='pending' AND created < ?").run(now - 60000);
    this.db.prepare("UPDATE messages SET status='uncertain' WHERE status='pending' AND created < ?").run(now - 60000);
  }
  list(session: string): ChatMessage[] {
    return this.db.prepare("SELECT id, role, text, status, created FROM (SELECT * FROM messages WHERE session=? ORDER BY id DESC LIMIT 100) ORDER BY id").all(session) as ChatMessage[];
  }
  limit(key: string, max: number, window: number, now = Date.now()) {
    this.db.prepare(`INSERT INTO limits VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET
      count=CASE WHEN expires <= ? THEN 1 ELSE count+1 END,
      expires=CASE WHEN expires <= ? THEN excluded.expires ELSE expires END`).run(key, now + window, now, now);
    return (this.db.prepare("SELECT count FROM limits WHERE key=?").get(key) as { count: number }).count <= max;
  }
  reserve(session: string, requestId: string, text: string, ip: string) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const existing = this.db.prepare("SELECT id,session,text,status FROM messages WHERE request_id=?").get(requestId) as { id: number; session: string; text: string; status: string } | undefined;
      if (existing) {
        if (existing.session !== session || existing.text !== text) throw new Error("conflict");
        this.db.exec("COMMIT");
        return { id: existing.id, fresh: false, status: existing.status };
      }
      const allowed = [this.limit(`send:${session}`, 5, 60000), this.limit(`ip:${ip}`, 20, 3600000), this.limit("daily", 250, 86400000)].every(Boolean);
      if (!allowed) { this.db.exec("COMMIT"); throw new Error("limited"); }
      const result = this.db.prepare("INSERT INTO messages(session,request_id,role,text,status,created) VALUES (?,?,'visitor',?,'pending',?)").run(session, requestId, text, Date.now());
      this.db.exec("COMMIT");
      return { id: Number(result.lastInsertRowid), fresh: true, status: "pending" };
    } catch (error) {
      if (this.db.isTransaction) this.db.exec("ROLLBACK");
      throw error;
    }
  }
  delivered(id: number, telegramId: number) {
    this.db.prepare("UPDATE messages SET status='sent',telegram_id=? WHERE id=?").run(telegramId, id);
  }
  reserveEmail(session: string, requestId: string, fingerprint: string, ip: string) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const existing = this.db.prepare("SELECT session,fingerprint,status FROM email_requests WHERE request_id=?").get(requestId) as { session: string; fingerprint: string; status: string } | undefined;
      if (existing) {
        if (existing.session !== session || existing.fingerprint !== fingerprint) throw new Error("conflict");
        this.db.exec("COMMIT");
        return { fresh: false, status: existing.status };
      }
      const allowed = [this.limit(`email-session:${session}`, 3, 600000), this.limit(`email-ip:${ip}`, 10, 3600000), this.limit("email-daily", 100, 86400000)].every(Boolean);
      if (!allowed) { this.db.exec("COMMIT"); throw new Error("limited"); }
      this.db.prepare("INSERT INTO email_requests VALUES (?,?,?,'pending',?)").run(requestId, session, fingerprint, Date.now());
      this.db.exec("COMMIT");
      return { fresh: true, status: "pending" };
    } catch (error) {
      if (this.db.isTransaction) this.db.exec("ROLLBACK");
      throw error;
    }
  }
  finishEmail(requestId: string, status: "sent" | "uncertain") {
    this.db.prepare("UPDATE email_requests SET status=? WHERE request_id=?").run(status, requestId);
  }
  uncertain(id: number) { this.db.prepare("UPDATE messages SET status='uncertain' WHERE id=?").run(id); }
  reply(update: number, replyTo: number, telegramId: number, text: string) {
    const original = this.db.prepare("SELECT session FROM messages WHERE telegram_id=?").get(replyTo) as { session: string } | undefined;
    if (!original) return false;
    this.db.prepare("INSERT OR IGNORE INTO messages(session,role,text,status,created,telegram_id,update_id) VALUES (?,'owner',?,'sent',?,?,?)").run(original.session, text, Date.now(), telegramId, update);
    return true;
  }
}
