export interface FSRSResult {
    stability: number;
    difficulty: number;
    retrievability: number;
    nextReview: Date;
    intervalDays: number;
}
export declare function scheduleReview(rating: 1 | 2 | 3 | 4, currentStability: number, currentDifficulty: number, reviewCount: number, lastReview?: Date): FSRSResult;
export declare function calculateRetrievability(stability: number, daysSinceReview: number): number;
export declare function accuracyToRating(correct: boolean, responseTime?: number): 1 | 2 | 3 | 4;
