export interface QuestionTemplate {
    subject: string;
    topic: string;
    type: 'multiple_choice' | 'short_answer' | 'free_response' | 'problem_solving';
    question: string;
    answer: string;
    explanation: string;
    choices?: string[];
    difficulty: 'easy' | 'medium' | 'hard';
    examWeight: number;
}
export declare const QUESTION_BANK: QuestionTemplate[];
export declare function getQuestionsBySubject(subject: string): QuestionTemplate[];
export declare function getQuestionsByTopic(subject: string, topic: string): QuestionTemplate[];
export declare function getRandomQuestions(subject: string, count: number): QuestionTemplate[];
export declare function getAllSubjects(): string[];
export declare function getTopicsForSubject(subject: string): string[];
