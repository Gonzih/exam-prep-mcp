import { getTopicStats, getRecentSessions } from './db.js';
import { EXAM_TOPICS } from './study-plan.js';
import { QUESTION_BANK } from './questions.js';
// Grade mapping for different exam types
const GRADE_MAPPINGS = {
    AP_Biology: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    AP_Chemistry: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    AP_US_History: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    AP_World_History: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    AP_Physics: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    AP_Calculus: (s) => {
        if (s >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (s >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (s >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (s >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    },
    SAT_Math: (s) => {
        if (s >= 90)
            return 'SAT Math Score: 750-800';
        if (s >= 80)
            return 'SAT Math Score: 680-750';
        if (s >= 70)
            return 'SAT Math Score: 600-680';
        if (s >= 60)
            return 'SAT Math Score: 520-600';
        if (s >= 50)
            return 'SAT Math Score: 440-520';
        return 'SAT Math Score: Below 440';
    },
    SAT_Reading: (s) => {
        if (s >= 90)
            return 'SAT Reading Score: 35-40';
        if (s >= 80)
            return 'SAT Reading Score: 30-35';
        if (s >= 70)
            return 'SAT Reading Score: 25-30';
        if (s >= 60)
            return 'SAT Reading Score: 20-25';
        return 'SAT Reading Score: Below 20';
    },
    MCAT: (s) => {
        if (s >= 90)
            return 'MCAT Score: 517-528 (97th+ percentile)';
        if (s >= 80)
            return 'MCAT Score: 511-516 (80th-96th percentile)';
        if (s >= 70)
            return 'MCAT Score: 505-510 (60th-79th percentile)';
        if (s >= 60)
            return 'MCAT Score: 499-504 (40th-59th percentile)';
        return 'MCAT Score: Below 499';
    },
    LSAT: (s) => {
        if (s >= 90)
            return 'LSAT Score: 170-180 (97th+ percentile)';
        if (s >= 80)
            return 'LSAT Score: 163-169 (88th-96th percentile)';
        if (s >= 70)
            return 'LSAT Score: 156-162 (70th-87th percentile)';
        if (s >= 60)
            return 'LSAT Score: 149-155 (42nd-69th percentile)';
        return 'LSAT Score: Below 149';
    },
    GRE: (s) => {
        if (s >= 90)
            return 'GRE Score: 165-170 Verbal, 165-170 Quant';
        if (s >= 80)
            return 'GRE Score: 158-164 Verbal, 158-164 Quant';
        if (s >= 70)
            return 'GRE Score: 152-157 Verbal, 152-157 Quant';
        if (s >= 60)
            return 'GRE Score: 145-151 Verbal, 145-151 Quant';
        return 'GRE Score: Below 145';
    },
};
function getGradeEstimate(examType, score) {
    const mapper = GRADE_MAPPINGS[examType];
    if (mapper)
        return mapper(score);
    // Generic AP mapping for unmapped types
    if (examType.startsWith('AP_')) {
        if (score >= 85)
            return 'AP Score: 5/5 (Extremely Well Qualified)';
        if (score >= 70)
            return 'AP Score: 4/5 (Well Qualified)';
        if (score >= 55)
            return 'AP Score: 3/5 (Qualified)';
        if (score >= 40)
            return 'AP Score: 2/5 (Possibly Qualified)';
        return 'AP Score: 1/5 (No Recommendation)';
    }
    return `Estimated score: ${Math.round(score)}%`;
}
function generateRecommendation(score, weakTopics, coveragePercent, trend, daysRemaining) {
    const parts = [];
    if (score >= 85) {
        parts.push('Excellent preparation! You are performing at a high level.');
    }
    else if (score >= 70) {
        parts.push('Good progress! You have a solid foundation.');
    }
    else if (score >= 55) {
        parts.push('Moderate preparation. More focused study will improve your score.');
    }
    else {
        parts.push('More intensive study is needed. Focus on building fundamentals.');
    }
    if (weakTopics.length > 0) {
        const topWeak = weakTopics.slice(0, 3).map(t => t.topic).join(', ');
        parts.push(`Prioritize these weak areas: ${topWeak}.`);
    }
    if (coveragePercent < 60) {
        parts.push(`You have only covered ${Math.round(coveragePercent)}% of topics — work through more areas.`);
    }
    if (trend === 'improving') {
        parts.push('Your performance is improving — keep up the momentum!');
    }
    else if (trend === 'declining') {
        parts.push('Your recent scores are declining. Consider reviewing earlier material.');
    }
    if (daysRemaining > 14) {
        parts.push('You have time to make significant improvements with consistent daily practice.');
    }
    else if (daysRemaining > 7) {
        parts.push('Focus on weak areas and complete at least one full mock exam.');
    }
    else {
        parts.push('Final stretch: review key concepts, rest well, and trust your preparation.');
    }
    return parts.join(' ');
}
export function calculateReadiness(profileId, examType, examDate) {
    const allTopicStats = getTopicStats(profileId);
    const examTopics = EXAM_TOPICS[examType] || [];
    // Get exam weight data from questions
    const topicWeights = {};
    for (const q of QUESTION_BANK) {
        if (q.subject === examType) {
            if (!topicWeights[q.topic] || q.examWeight > topicWeights[q.topic]) {
                topicWeights[q.topic] = q.examWeight;
            }
        }
    }
    // Calculate per-topic accuracy
    const topicScores = [];
    let weightedScore = 0;
    let totalWeight = 0;
    for (const stats of allTopicStats) {
        if (stats.total_attempts === 0)
            continue;
        const accuracy = (stats.correct_attempts / stats.total_attempts) * 100;
        const weight = topicWeights[stats.topic] || 0.5;
        topicScores.push({
            topic: stats.topic,
            accuracy,
            attempts: stats.total_attempts
        });
        weightedScore += accuracy * weight;
        totalWeight += weight;
    }
    const baseScore = totalWeight > 0 ? weightedScore / totalWeight : 0;
    // Coverage bonus
    const practicedTopics = new Set(allTopicStats.filter(s => s.total_attempts > 0).map(s => s.topic));
    const examSpecificTopics = examTopics.length > 0 ? examTopics : [...practicedTopics];
    const coveragePercent = examSpecificTopics.length > 0
        ? (practicedTopics.size / examSpecificTopics.length) * 100
        : 0;
    let coverageBonus = 0;
    if (coveragePercent >= 80)
        coverageBonus = 20;
    else if (coveragePercent >= 60)
        coverageBonus = 10;
    // Trend calculation from recent sessions
    const recentSessions = getRecentSessions(profileId, 20);
    let trend = 'stable';
    let trendModifier = 0;
    if (recentSessions.length >= 6) {
        const recent5 = recentSessions.slice(0, 5);
        const prev5 = recentSessions.slice(5, 10);
        const recentAccuracy = recent5.reduce((sum, s) => sum + (s.questions_answered > 0 ? s.correct / s.questions_answered : 0), 0) / recent5.length;
        const prevAccuracy = prev5.reduce((sum, s) => sum + (s.questions_answered > 0 ? s.correct / s.questions_answered : 0), 0) / prev5.length;
        const diff = recentAccuracy - prevAccuracy;
        if (diff > 0.05) {
            trend = 'improving';
            trendModifier = 5;
        }
        else if (diff < -0.05) {
            trend = 'declining';
            trendModifier = -5;
        }
    }
    // Time modifier
    const now = new Date();
    const examDateObj = new Date(examDate);
    const daysRemaining = Math.max(0, Math.ceil((examDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const timeModifier = daysRemaining > 30 ? 3 : daysRemaining > 14 ? 1 : 0;
    // Final score (clamped 0-100)
    const rawScore = baseScore + (coverageBonus * 0.3) + trendModifier + timeModifier;
    const score = Math.max(0, Math.min(100, rawScore));
    // Identify strong and weak topics
    const strongTopics = topicScores
        .filter(t => t.accuracy >= 80)
        .sort((a, b) => b.accuracy - a.accuracy);
    const weakTopics = topicScores
        .filter(t => t.accuracy < 60)
        .sort((a, b) => a.accuracy - b.accuracy);
    const recommendation = generateRecommendation(score, weakTopics, coveragePercent, trend, daysRemaining);
    const estimatedGrade = getGradeEstimate(examType, score);
    return {
        score: Math.round(score),
        strongTopics,
        weakTopics,
        coveragePercent: Math.round(coveragePercent),
        trend,
        recommendation,
        estimatedGrade
    };
}
