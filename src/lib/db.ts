import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import type { Activity, NewActivity, Suggestion, GenerationRun, SuggestionStatus } from "@/types";

const DB_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "rabbit.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (db) return db;

  fs.mkdirSync(DB_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      url TEXT,
      description TEXT,
      source_type TEXT NOT NULL DEFAULT 'manual',
      tags TEXT NOT NULL DEFAULT '[]',
      metadata TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      logged_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS suggestions (
      id TEXT PRIMARY KEY,
      batch_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      starting_resources TEXT NOT NULL DEFAULT '[]',
      estimated_depth TEXT NOT NULL DEFAULT 'medium',
      estimated_time TEXT NOT NULL DEFAULT '',
      interest_score REAL NOT NULL DEFAULT 0.5,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS generation_runs (
      id TEXT PRIMARY KEY,
      activity_count INTEGER NOT NULL,
      prompt_summary TEXT NOT NULL,
      model TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_activities_source_type ON activities(source_type);
    CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at);
    CREATE INDEX IF NOT EXISTS idx_suggestions_batch_id ON suggestions(batch_id);
    CREATE INDEX IF NOT EXISTS idx_suggestions_status ON suggestions(status);
  `);
}

function rowToActivity(row: Record<string, unknown>): Activity {
  return {
    id: row.id as string,
    title: row.title as string,
    url: (row.url as string) || null,
    description: (row.description as string) || null,
    sourceType: row.source_type as Activity["sourceType"],
    tags: JSON.parse((row.tags as string) || "[]"),
    metadata: JSON.parse((row.metadata as string) || "{}"),
    createdAt: row.created_at as string,
    loggedAt: row.logged_at as string,
  };
}

function rowToSuggestion(row: Record<string, unknown>): Suggestion {
  return {
    id: row.id as string,
    batchId: row.batch_id as string,
    topic: row.topic as string,
    reasoning: row.reasoning as string,
    startingResources: JSON.parse((row.starting_resources as string) || "[]"),
    estimatedDepth: row.estimated_depth as Suggestion["estimatedDepth"],
    estimatedTime: row.estimated_time as string,
    interestScore: row.interest_score as number,
    status: row.status as Suggestion["status"],
    createdAt: row.created_at as string,
  };
}

// Activity operations

export function getAllActivities(filters?: {
  sourceType?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): { activities: Activity[]; total: number } {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.sourceType) {
    conditions.push("source_type = ?");
    params.push(filters.sourceType);
  }
  if (filters?.search) {
    conditions.push("(title LIKE ? OR description LIKE ? OR url LIKE ?)");
    const term = `%${filters.search}%`;
    params.push(term, term, term);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRow = db.prepare(`SELECT COUNT(*) as count FROM activities ${where}`).get(...params) as { count: number };
  const total = countRow.count;

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;
  const rows = db
    .prepare(`SELECT * FROM activities ${where} ORDER BY logged_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as Record<string, unknown>[];

  return { activities: rows.map(rowToActivity), total };
}

export function getActivityById(id: string): Activity | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM activities WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? rowToActivity(row) : null;
}

export function createActivity(data: NewActivity): Activity {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO activities (id, title, url, description, source_type, tags, metadata, created_at, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    data.title,
    data.url || null,
    data.description || null,
    data.sourceType,
    JSON.stringify(data.tags || []),
    JSON.stringify(data.metadata || {}),
    now,
    data.loggedAt || now
  );

  return getActivityById(id)!;
}

export function createActivities(items: NewActivity[]): number {
  const db = getDb();
  const insert = db.prepare(
    `INSERT INTO activities (id, title, url, description, source_type, tags, metadata, created_at, logged_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    let count = 0;
    for (const data of items) {
      insert.run(
        crypto.randomUUID(),
        data.title,
        data.url || null,
        data.description || null,
        data.sourceType,
        JSON.stringify(data.tags || []),
        JSON.stringify(data.metadata || {}),
        now,
        data.loggedAt || now
      );
      count++;
    }
    return count;
  });

  return tx();
}

export function updateActivity(id: string, data: Partial<NewActivity>): Activity | null {
  const db = getDb();
  const existing = getActivityById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const params: unknown[] = [];

  if (data.title !== undefined) { fields.push("title = ?"); params.push(data.title); }
  if (data.url !== undefined) { fields.push("url = ?"); params.push(data.url || null); }
  if (data.description !== undefined) { fields.push("description = ?"); params.push(data.description || null); }
  if (data.sourceType !== undefined) { fields.push("source_type = ?"); params.push(data.sourceType); }
  if (data.tags !== undefined) { fields.push("tags = ?"); params.push(JSON.stringify(data.tags)); }
  if (data.metadata !== undefined) { fields.push("metadata = ?"); params.push(JSON.stringify(data.metadata)); }
  if (data.loggedAt !== undefined) { fields.push("logged_at = ?"); params.push(data.loggedAt); }

  if (fields.length === 0) return existing;

  params.push(id);
  db.prepare(`UPDATE activities SET ${fields.join(", ")} WHERE id = ?`).run(...params);
  return getActivityById(id);
}

export function deleteActivity(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM activities WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getExistingUrls(urls: string[]): Set<string> {
  if (urls.length === 0) return new Set();
  const db = getDb();
  const placeholders = urls.map(() => "?").join(",");
  const rows = db.prepare(`SELECT url FROM activities WHERE url IN (${placeholders})`).all(...urls) as { url: string }[];
  return new Set(rows.map((r) => r.url));
}

export function getRecentActivitySummary(limit = 100): Activity[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM activities ORDER BY logged_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];
  return rows.map(rowToActivity);
}

export function getActivityStats(): { total: number; thisWeek: number; bySource: Record<string, number> } {
  const db = getDb();
  const total = (db.prepare("SELECT COUNT(*) as count FROM activities").get() as { count: number }).count;

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const thisWeek = (db.prepare("SELECT COUNT(*) as count FROM activities WHERE created_at >= ?").get(weekAgo) as { count: number }).count;

  const sourceRows = db.prepare("SELECT source_type, COUNT(*) as count FROM activities GROUP BY source_type").all() as { source_type: string; count: number }[];
  const bySource: Record<string, number> = {};
  for (const row of sourceRows) {
    bySource[row.source_type] = row.count;
  }

  return { total, thisWeek, bySource };
}

// Suggestion operations

export function getAllSuggestions(filters?: {
  status?: string;
  batchId?: string;
  limit?: number;
  offset?: number;
}): { suggestions: Suggestion[]; total: number } {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.status) {
    conditions.push("status = ?");
    params.push(filters.status);
  }
  if (filters?.batchId) {
    conditions.push("batch_id = ?");
    params.push(filters.batchId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countRow = db.prepare(`SELECT COUNT(*) as count FROM suggestions ${where}`).get(...params) as { count: number };

  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;
  const rows = db
    .prepare(`SELECT * FROM suggestions ${where} ORDER BY created_at DESC, interest_score DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as Record<string, unknown>[];

  return { suggestions: rows.map(rowToSuggestion), total: countRow.count };
}

export function createSuggestionBatch(
  run: Omit<GenerationRun, "id" | "createdAt">,
  suggestions: Omit<Suggestion, "id" | "batchId" | "status" | "createdAt">[]
): string {
  const db = getDb();
  const batchId = crypto.randomUUID();
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO generation_runs (id, activity_count, prompt_summary, model, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(batchId, run.activityCount, run.promptSummary, run.model, now);

    const insertSugg = db.prepare(
      `INSERT INTO suggestions (id, batch_id, topic, reasoning, starting_resources, estimated_depth, estimated_time, interest_score, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
    );

    for (const s of suggestions) {
      insertSugg.run(
        crypto.randomUUID(),
        batchId,
        s.topic,
        s.reasoning,
        JSON.stringify(s.startingResources),
        s.estimatedDepth,
        s.estimatedTime,
        s.interestScore,
        now
      );
    }
  });

  tx();
  return batchId;
}

export function updateSuggestionStatus(id: string, status: SuggestionStatus): boolean {
  const db = getDb();
  const result = db.prepare("UPDATE suggestions SET status = ? WHERE id = ?").run(status, id);
  return result.changes > 0;
}

export function getSuggestionStats(): { total: number; totalRuns: number } {
  const db = getDb();
  const total = (db.prepare("SELECT COUNT(*) as count FROM suggestions").get() as { count: number }).count;
  const totalRuns = (db.prepare("SELECT COUNT(*) as count FROM generation_runs").get() as { count: number }).count;
  return { total, totalRuns };
}
