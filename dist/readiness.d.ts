export interface ReadinessReport {
    score: number;
    strongTopics: TopicScore[];
    weakTopics: TopicScore[];
    coveragePercent: number;
    trend: 'improving' | 'declining' | 'stable';
    recommendation: string;
    estimatedGrade: string;
}
export interface TopicScore {
    topic: string;
    accuracy: number;
    attempts: number;
}
export declare function calculateReadiness(profileId: string, examType: string, examDate: string): ReadinessReport;
