import Database from 'better-sqlite3';
export interface Card {
    id: string;
    profile_id: string;
    subject: string;
    topic: string;
    question: string;
    answer: string;
    difficulty: number;
    stability: number;
    retrievability: number;
    next_review: string | null;
    review_count: number;
    last_rating: number | null;
    created_at: string;
}
export interface Session {
    id: string;
    profile_id: string;
    exam_type: string;
    started_at: string;
    ended_at: string | null;
    questions_answered: number;
    correct: number;
    readiness_score: number | null;
}
export interface ExamConfig {
    profile_id: string;
    exam_type: string;
    exam_date: string;
    current_level: string;
    created_at: string;
}
export interface TopicStats {
    profile_id: string;
    topic: string;
    subject: string;
    total_attempts: number;
    correct_attempts: number;
    last_attempt: string | null;
}
export declare function getDb(): Database.Database;
export declare function initDb(): Database.Database;
export declare function insertCard(card: Card): void;
export declare function getCard(id: string): Card | undefined;
export declare function updateCard(card: Partial<Card> & {
    id: string;
}): void;
export declare function getDueCards(profileId: string, now: string, limit: number): Card[];
export declare function getNewCards(profileId: string, limit: number): Card[];
export declare function getCardsByProfile(profileId: string): Card[];
export declare function countCardsByQuestion(profileId: string, question: string): number;
export declare function getCardsByTopic(profileId: string, topic: string, limit: number): Card[];
export declare function getAllCardsForExam(profileId: string, subject: string, limit: number): Card[];
export declare function insertSession(session: Session): void;
export declare function updateSession(session: Partial<Session> & {
    id: string;
}): void;
export declare function getSession(id: string): Session | undefined;
export declare function getRecentSessions(profileId: string, limit: number): Session[];
export declare function upsertExamConfig(config: ExamConfig): void;
export declare function getExamConfig(profileId: string): ExamConfig | undefined;
export declare function upsertTopicStats(stats: TopicStats): void;
export declare function getTopicStats(profileId: string): TopicStats[];
export declare function getTopicStat(profileId: string, topic: string): TopicStats | undefined;
export declare function getWeakTopics(profileId: string, threshold: number): TopicStats[];
