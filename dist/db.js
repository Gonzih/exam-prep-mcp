import Database from 'better-sqlite3';
import { homedir } from 'os';
import { join } from 'path';
import { mkdirSync } from 'fs';
let db = null;
export function getDb() {
    if (!db) {
        db = initDb();
    }
    return db;
}
export function initDb() {
    const dbPath = process.env.EXAM_PREP_DB || join(homedir(), '.exam-prep', 'study.sqlite');
    const dir = dbPath.substring(0, dbPath.lastIndexOf('/'));
    mkdirSync(dir, { recursive: true });
    const database = new Database(dbPath);
    database.pragma('journal_mode = WAL');
    database.exec(`
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      difficulty REAL DEFAULT 0.3,
      stability REAL DEFAULT 1.0,
      retrievability REAL DEFAULT 1.0,
      next_review TEXT,
      review_count INTEGER DEFAULT 0,
      last_rating INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      exam_type TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      questions_answered INTEGER DEFAULT 0,
      correct INTEGER DEFAULT 0,
      readiness_score REAL
    );

    CREATE TABLE IF NOT EXISTS exam_config (
      profile_id TEXT PRIMARY KEY,
      exam_type TEXT NOT NULL,
      exam_date TEXT NOT NULL,
      current_level TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS topic_stats (
      profile_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      subject TEXT NOT NULL,
      total_attempts INTEGER DEFAULT 0,
      correct_attempts INTEGER DEFAULT 0,
      last_attempt TEXT,
      PRIMARY KEY (profile_id, topic)
    );
  `);
    db = database;
    return database;
}
// Card CRUD
export function insertCard(card) {
    const database = getDb();
    database.prepare(`
    INSERT OR IGNORE INTO cards
      (id, profile_id, subject, topic, question, answer, difficulty, stability, retrievability, next_review, review_count, last_rating, created_at)
    VALUES
      (@id, @profile_id, @subject, @topic, @question, @answer, @difficulty, @stability, @retrievability, @next_review, @review_count, @last_rating, @created_at)
  `).run(card);
}
export function getCard(id) {
    return getDb().prepare('SELECT * FROM cards WHERE id = ?').get(id);
}
export function updateCard(card) {
    const database = getDb();
    database.prepare(`
    UPDATE cards SET
      difficulty = @difficulty,
      stability = @stability,
      retrievability = @retrievability,
      next_review = @next_review,
      review_count = @review_count,
      last_rating = @last_rating
    WHERE id = @id
  `).run(card);
}
export function getDueCards(profileId, now, limit) {
    return getDb().prepare(`
    SELECT * FROM cards
    WHERE profile_id = ? AND (next_review IS NULL OR next_review <= ?)
    ORDER BY next_review ASC NULLS FIRST
    LIMIT ?
  `).all(profileId, now, limit);
}
export function getNewCards(profileId, limit) {
    return getDb().prepare(`
    SELECT * FROM cards
    WHERE profile_id = ? AND review_count = 0
    ORDER BY created_at ASC
    LIMIT ?
  `).all(profileId, limit);
}
export function getCardsByProfile(profileId) {
    return getDb().prepare('SELECT * FROM cards WHERE profile_id = ?').all(profileId);
}
export function countCardsByQuestion(profileId, question) {
    const row = getDb().prepare('SELECT COUNT(*) as cnt FROM cards WHERE profile_id = ? AND question = ?').get(profileId, question);
    return row.cnt;
}
export function getCardsByTopic(profileId, topic, limit) {
    return getDb().prepare(`
    SELECT * FROM cards WHERE profile_id = ? AND topic = ?
    ORDER BY RANDOM() LIMIT ?
  `).all(profileId, topic, limit);
}
export function getAllCardsForExam(profileId, subject, limit) {
    return getDb().prepare(`
    SELECT * FROM cards WHERE profile_id = ? AND subject = ?
    ORDER BY RANDOM() LIMIT ?
  `).all(profileId, subject, limit);
}
// Session CRUD
export function insertSession(session) {
    getDb().prepare(`
    INSERT INTO sessions (id, profile_id, exam_type, started_at, ended_at, questions_answered, correct, readiness_score)
    VALUES (@id, @profile_id, @exam_type, @started_at, @ended_at, @questions_answered, @correct, @readiness_score)
  `).run(session);
}
export function updateSession(session) {
    getDb().prepare(`
    UPDATE sessions SET
      ended_at = @ended_at,
      questions_answered = @questions_answered,
      correct = @correct,
      readiness_score = @readiness_score
    WHERE id = @id
  `).run(session);
}
export function getSession(id) {
    return getDb().prepare('SELECT * FROM sessions WHERE id = ?').get(id);
}
export function getRecentSessions(profileId, limit) {
    return getDb().prepare(`
    SELECT * FROM sessions WHERE profile_id = ? ORDER BY started_at DESC LIMIT ?
  `).all(profileId, limit);
}
// Exam Config CRUD
export function upsertExamConfig(config) {
    getDb().prepare(`
    INSERT OR REPLACE INTO exam_config (profile_id, exam_type, exam_date, current_level, created_at)
    VALUES (@profile_id, @exam_type, @exam_date, @current_level, @created_at)
  `).run(config);
}
export function getExamConfig(profileId) {
    return getDb().prepare('SELECT * FROM exam_config WHERE profile_id = ?').get(profileId);
}
// Topic Stats CRUD
export function upsertTopicStats(stats) {
    getDb().prepare(`
    INSERT INTO topic_stats (profile_id, topic, subject, total_attempts, correct_attempts, last_attempt)
    VALUES (@profile_id, @topic, @subject, @total_attempts, @correct_attempts, @last_attempt)
    ON CONFLICT(profile_id, topic) DO UPDATE SET
      total_attempts = topic_stats.total_attempts + @total_attempts,
      correct_attempts = topic_stats.correct_attempts + @correct_attempts,
      last_attempt = @last_attempt,
      subject = @subject
  `).run(stats);
}
export function getTopicStats(profileId) {
    return getDb().prepare('SELECT * FROM topic_stats WHERE profile_id = ?').all(profileId);
}
export function getTopicStat(profileId, topic) {
    return getDb().prepare('SELECT * FROM topic_stats WHERE profile_id = ? AND topic = ?').get(profileId, topic);
}
export function getWeakTopics(profileId, threshold) {
    return getDb().prepare(`
    SELECT * FROM topic_stats
    WHERE profile_id = ? AND total_attempts >= 3
      AND CAST(correct_attempts AS REAL) / total_attempts < ?
    ORDER BY CAST(correct_attempts AS REAL) / total_attempts ASC
  `).all(profileId, threshold);
}
