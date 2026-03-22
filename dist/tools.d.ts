export interface SetExamInput {
    profileId: string;
    examType: string;
    examDate: string;
    currentLevel: 'beginner' | 'intermediate' | 'advanced';
}
export interface GetDailySessionInput {
    profileId: string;
}
export interface AnswerQuestionInput {
    profileId: string;
    cardId: string;
    answer: string;
    rating?: 1 | 2 | 3 | 4;
}
export interface StartMockExamInput {
    profileId: string;
}
export interface SubmitMockExamInput {
    sessionId: string;
    answers: Array<{
        cardId: string;
        answer: string;
    }>;
}
export interface GetReadinessInput {
    profileId: string;
}
export interface GetWeakAreasInput {
    profileId: string;
}
export declare function setExam(input: SetExamInput): Promise<{
    success: boolean;
    message: string;
    seededCards: number;
    daysRemaining: number;
    topicsIdentified: string[];
    studyPlan: {
        examType: string;
        examDate: string;
        daysRemaining: number;
        weeklyGoals: string[];
        first7Days: import("./study-plan.js").DayPlan[];
    };
}>;
export declare function getDailySession(input: GetDailySessionInput): Promise<{
    questions: {
        cardId: string;
        subject: string;
        topic: string;
        question: string;
        type: "multiple_choice" | "short_answer" | "free_response" | "problem_solving";
        choices: string[] | undefined;
        difficulty: string;
        reviewCount: number;
    }[];
    estimatedMinutes: number;
    focusAreas: string[];
    totalDue: number;
    examType: string;
    examDate: string;
}>;
export declare function answerQuestion(input: AnswerQuestionInput): Promise<{
    correct: boolean;
    correctAnswer: string;
    explanation: string;
    nextReview: string;
    intervalDays: number;
    rating: 1 | 2 | 3 | 4;
    weakAreaAlert: string | undefined;
    topic: string;
    subject: string;
}>;
export declare function startMockExam(input: StartMockExamInput): Promise<{
    sessionId: string;
    questions: {
        cardId: string;
        subject: string;
        topic: string;
        question: string;
        type: "multiple_choice" | "short_answer" | "free_response" | "problem_solving";
        choices: string[] | undefined;
    }[];
    timeLimitMins: number;
    totalQuestions: number;
    examType: string;
    instructions: string;
}>;
export declare function submitMockExam(input: SubmitMockExamInput): Promise<{
    score: number;
    correct: number;
    total: number;
    passingThreshold: number;
    passed: boolean;
    estimatedGrade: string;
    readinessScore: number | undefined;
    topicBreakdown: {
        topic: string;
        correct: number;
        total: number;
        accuracy: number;
    }[];
    strongestTopics: string[];
    weakestTopics: string[];
    recommendation: string | undefined;
}>;
export declare function getReadiness(input: GetReadinessInput): Promise<{
    score: number;
    strongTopics: import("./readiness.js").TopicScore[];
    weakTopics: import("./readiness.js").TopicScore[];
    coveragePercent: number;
    trend: "improving" | "declining" | "stable";
    recommendation: string;
    estimatedGrade: string;
    profileId: string;
    examType: string;
    examDate: string;
}>;
export interface WeakArea {
    topic: string;
    subject: string;
    accuracy: number;
    attempts: number;
    correctAttempts: number;
}
export declare function getWeakAreas(input: GetWeakAreasInput): Promise<{
    profileId: string;
    examType: string | undefined;
    topics: WeakArea[];
    suggestedFocus: string;
    totalWeakTopics: number;
}>;
