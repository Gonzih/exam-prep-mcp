// FSRS-5 Spaced Repetition Algorithm Implementation
const FSRS_PARAMS = {
    w: [
        0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0589,
        1.5330, 0.1544, 1.0071, 1.9299, 0.1100, 0.2900, 2.2700, 0.2500, 2.9898
    ]
};
export function scheduleReview(rating, currentStability, currentDifficulty, reviewCount, lastReview) {
    const w = FSRS_PARAMS.w;
    let stability;
    let difficulty;
    let retrievability;
    if (reviewCount === 0) {
        // Initial scheduling for new cards
        switch (rating) {
            case 1:
                stability = w[0];
                break; // Again
            case 2:
                stability = w[1];
                break; // Hard
            case 3:
                stability = w[2];
                break; // Good
            case 4:
                stability = w[3];
                break; // Easy
        }
        // Initial difficulty
        difficulty = w[4] - Math.exp(w[5] * (rating - 1)) + 1;
        difficulty = Math.max(1, Math.min(10, difficulty));
        retrievability = 1.0;
    }
    else {
        // Review scheduling
        const now = new Date();
        const elapsed = lastReview
            ? (now.getTime() - lastReview.getTime()) / (1000 * 60 * 60 * 24)
            : 1;
        // R(t) = e^(-0.9 * t / S)
        retrievability = calculateRetrievability(currentStability, elapsed);
        // Update difficulty using mean reversion
        const deltaDifficulty = -w[6] * (rating - 3);
        difficulty = currentDifficulty + deltaDifficulty * (10 - currentDifficulty) / 9;
        difficulty = Math.max(1, Math.min(10, difficulty));
        // Calculate new stability based on rating
        let stabilityMultiplier;
        if (rating === 1) {
            // Forgetting — reset stability
            stability = w[11] * Math.pow(difficulty, -w[12]) *
                (Math.pow(currentStability + 1, w[13]) - 1) *
                Math.exp(w[14] * (1 - retrievability));
        }
        else {
            // Recall — increase stability
            const ratingFactor = rating === 2 ? w[15] : (rating === 4 ? w[16] : 1.0);
            stabilityMultiplier = Math.exp(w[8]) *
                (11 - difficulty) *
                Math.pow(currentStability, -w[9]) *
                (Math.exp(w[10] * (1 - retrievability)) - 1) *
                ratingFactor;
            stability = currentStability * (1 + stabilityMultiplier);
        }
        stability = Math.max(0.1, stability);
    }
    // Calculate next review interval
    // For target retrievability of 0.9: interval = S * ln(0.9) / ln(R_target)
    // Simplified: interval ≈ stability (days to reach 90% retrievability)
    const targetRetrievability = 0.9;
    let intervalDays = Math.round(stability * Math.log(targetRetrievability) / Math.log(0.9));
    // Clamp interval
    intervalDays = Math.max(1, Math.min(36500, intervalDays));
    // For "Again" ratings, short review
    if (rating === 1) {
        intervalDays = 1;
    }
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + intervalDays);
    return {
        stability,
        difficulty,
        retrievability,
        nextReview,
        intervalDays
    };
}
// R(t) = e^(-t/S) where t = days since last review, S = stability
export function calculateRetrievability(stability, daysSinceReview) {
    if (daysSinceReview <= 0)
        return 1.0;
    const r = Math.exp(-0.9 * daysSinceReview / stability);
    return Math.max(0, Math.min(1, r));
}
// Map a 0-1 accuracy to a rating
export function accuracyToRating(correct, responseTime) {
    if (!correct)
        return 1; // Again
    if (responseTime && responseTime > 60)
        return 2; // Hard (took long)
    return 3; // Good (default)
}
