export interface StudyPlan {
    examType: string;
    examDate: string;
    daysRemaining: number;
    dailySchedule: DayPlan[];
    topicsIdentified: string[];
    weeklyGoals: string[];
}
export interface DayPlan {
    date: string;
    dayNumber: number;
    activities: Activity[];
    estimatedMinutes: number;
    isMockExam: boolean;
}
export interface Activity {
    topic: string;
    type: 'study' | 'practice' | 'review' | 'mock_exam';
    durationMinutes: number;
    description: string;
}
export declare const EXAM_TOPICS: Record<string, string[]>;
export declare const EXAM_TIME_LIMITS: Record<string, number>;
export declare const MOCK_EXAM_QUESTIONS: Record<string, number>;
export declare function generateStudyPlan(examType: string, examDate: string, currentLevel: 'beginner' | 'intermediate' | 'advanced', weakTopics?: string[]): StudyPlan;
