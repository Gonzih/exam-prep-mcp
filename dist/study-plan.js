// Topic lists per exam type
export const EXAM_TOPICS = {
    AP_Biology: [
        'Cell Structure',
        'DNA Replication',
        'Transcription and Translation',
        'Cell Division',
        'Mendelian Genetics',
        'Evolution and Natural Selection',
        'Ecology',
        'Photosynthesis',
        'Cellular Respiration',
        'Plant Systems',
        'Animal Systems',
        'Genetics',
    ],
    AP_Chemistry: [
        'Atomic Structure',
        'Chemical Bonding',
        'Stoichiometry',
        'Gas Laws',
        'Thermodynamics',
        'Chemical Equilibrium',
        'Acids and Bases',
        'Electrochemistry',
        'Kinetics',
        'Nuclear Chemistry',
    ],
    AP_US_History: [
        'Colonial Period',
        'American Revolution',
        'Constitutional Convention',
        'Early Republic',
        'Antebellum and Civil War',
        'Reconstruction Era',
        'Gilded Age',
        'Progressive Era',
        'World War I',
        'World War II',
        'Cold War',
        'Civil Rights Movement',
        'Modern America',
    ],
    AP_World_History: [
        'Ancient Civilizations',
        'Classical Period',
        'Post-Classical Period',
        'Renaissance and Reformation',
        'Early Modern Period',
        'Industrialization',
        'Imperialism',
        'World War I',
        'World War II',
        'Cold War',
        'Globalization',
    ],
    AP_Physics: [
        'Kinematics',
        'Newton\'s Laws',
        'Energy and Work',
        'Momentum',
        'Circular Motion',
        'Gravity',
        'Electricity',
        'Magnetism',
        'Waves and Optics',
        'Thermodynamics',
    ],
    AP_Calculus: [
        'Limits and Continuity',
        'Derivatives',
        'Applications of Derivatives',
        'Integration',
        'Applications of Integration',
        'Differential Equations',
        'Sequences and Series',
    ],
    AP_Statistics: [
        'Exploratory Data Analysis',
        'Sampling and Experiments',
        'Probability',
        'Probability Distributions',
        'Sampling Distributions',
        'Confidence Intervals',
        'Hypothesis Testing',
        'Regression',
    ],
    AP_English: [
        'Rhetorical Analysis',
        'Argument and Evidence',
        'Synthesis Essays',
        'Literary Analysis',
        'Close Reading',
        'Grammar and Style',
    ],
    AP_Economics: [
        'Supply and Demand',
        'Elasticity',
        'Consumer Theory',
        'Production and Costs',
        'Market Structures',
        'GDP and Macroeconomics',
        'Money and Banking',
        'Monetary Policy',
        'Fiscal Policy',
        'International Trade',
    ],
    SAT_Math: [
        'Linear Equations',
        'Linear Inequalities',
        'Systems of Equations',
        'Quadratic Equations',
        'Percentages and Proportions',
        'Statistics and Probability',
        'Geometry',
        'Word Problems',
        'Functions',
        'Data Analysis',
    ],
    SAT_Reading: [
        'Main Idea and Purpose',
        'Evidence and Support',
        'Vocabulary in Context',
        'Inference Questions',
        'Passage Structure',
        'Comparing Passages',
        'Data Interpretation',
    ],
    SAT_Writing: [
        'Grammar Rules',
        'Sentence Structure',
        'Punctuation',
        'Word Choice',
        'Organization and Transitions',
        'Evidence and Clarity',
    ],
    MCAT: [
        'Biology and Biochemistry',
        'Chemistry and Physics',
        'Psychology and Sociology',
        'Critical Analysis',
        'Research Methods',
        'Statistics',
    ],
    LSAT: [
        'Logical Reasoning',
        'Analytical Reasoning (Logic Games)',
        'Reading Comprehension',
        'Argument Structure',
        'Formal Logic',
    ],
    GRE: [
        'Verbal Reasoning',
        'Quantitative Reasoning',
        'Analytical Writing',
        'Algebra',
        'Geometry',
        'Data Analysis',
        'Reading Comprehension',
    ],
};
// Exam time limits in minutes
export const EXAM_TIME_LIMITS = {
    AP_Biology: 170,
    AP_Chemistry: 190,
    AP_US_History: 205,
    AP_World_History: 205,
    AP_Physics: 180,
    AP_Calculus: 195,
    AP_Statistics: 180,
    AP_English: 215,
    AP_Economics: 130,
    SAT_Math: 70,
    SAT_Reading: 65,
    SAT_Writing: 35,
    MCAT: 375,
    LSAT: 175,
    GRE: 225,
};
export const MOCK_EXAM_QUESTIONS = {
    AP_Biology: 60,
    AP_Chemistry: 60,
    AP_US_History: 55,
    AP_World_History: 55,
    AP_Physics: 50,
    AP_Calculus: 45,
    AP_Statistics: 40,
    AP_English: 45,
    AP_Economics: 60,
    SAT_Math: 44,
    SAT_Reading: 52,
    SAT_Writing: 44,
    MCAT: 230,
    LSAT: 100,
    GRE: 80,
};
export function generateStudyPlan(examType, examDate, currentLevel, weakTopics) {
    const now = new Date();
    const examDateObj = new Date(examDate);
    const msPerDay = 1000 * 60 * 60 * 24;
    const daysRemaining = Math.max(1, Math.ceil((examDateObj.getTime() - now.getTime()) / msPerDay));
    const allTopics = EXAM_TOPICS[examType] || ['General Study'];
    const topicsIdentified = [...allTopics];
    // Level-based settings
    const minutesPerTopic = currentLevel === 'beginner' ? 60 : currentLevel === 'intermediate' ? 45 : 30;
    const topicsPerDay = currentLevel === 'beginner' ? 1 : currentLevel === 'intermediate' ? 2 : 3;
    // Build topic schedule with weak areas weighted 2x
    const weightedTopics = [];
    for (const topic of allTopics) {
        const isWeak = weakTopics && weakTopics.includes(topic);
        weightedTopics.push(topic);
        if (isWeak) {
            weightedTopics.push(topic); // Add again for 2x weight
        }
    }
    // Build daily schedule
    const dailySchedule = [];
    let topicIndex = 0;
    const weeklyGoals = [];
    for (let day = 0; day < Math.min(daysRemaining, 90); day++) {
        const date = new Date(now);
        date.setDate(date.getDate() + day);
        const dateStr = date.toISOString().split('T')[0];
        const dayNumber = day + 1;
        // Mock exams at 7 and 3 days before exam
        const daysBeforeExam = daysRemaining - day;
        const isMockExam = daysBeforeExam === 7 || daysBeforeExam === 3;
        const activities = [];
        let estimatedMinutes = 0;
        if (isMockExam) {
            const timeLimitMins = EXAM_TIME_LIMITS[examType] || 120;
            activities.push({
                topic: 'Full Mock Exam',
                type: 'mock_exam',
                durationMinutes: timeLimitMins + 30,
                description: `Full-length ${examType} practice exam simulating real conditions. Review all answers afterward.`
            });
            estimatedMinutes = timeLimitMins + 30;
        }
        else if (daysBeforeExam === 1) {
            // Day before: light review
            activities.push({
                topic: 'Final Review',
                type: 'review',
                durationMinutes: 30,
                description: 'Light review of key formulas and concepts. Rest and prepare for exam day.'
            });
            estimatedMinutes = 30;
        }
        else {
            // Regular study day
            const dayTopics = weightedTopics.slice(topicIndex % weightedTopics.length, (topicIndex % weightedTopics.length) + topicsPerDay);
            topicIndex += topicsPerDay;
            // Deduplicate topics for this day
            const uniqueDayTopics = [...new Set(dayTopics)];
            for (const topic of uniqueDayTopics) {
                const isWeak = weakTopics && weakTopics.includes(topic);
                activities.push({
                    topic,
                    type: 'study',
                    durationMinutes: minutesPerTopic,
                    description: `Study ${topic} — ${isWeak ? 'focus area (weak topic)' : 'core concepts and examples'}`
                });
                estimatedMinutes += minutesPerTopic;
                // Add practice component
                activities.push({
                    topic,
                    type: 'practice',
                    durationMinutes: 15,
                    description: `Practice questions for ${topic}`
                });
                estimatedMinutes += 15;
            }
            // Weekly review on Sundays
            if (date.getDay() === 0) {
                activities.push({
                    topic: 'Weekly Review',
                    type: 'review',
                    durationMinutes: 30,
                    description: 'Review all topics covered this week. Identify areas needing more attention.'
                });
                estimatedMinutes += 30;
            }
        }
        dailySchedule.push({
            date: dateStr,
            dayNumber,
            activities,
            estimatedMinutes,
            isMockExam
        });
    }
    // Generate weekly goals
    const weeksRemaining = Math.ceil(daysRemaining / 7);
    const topicsPerWeek = Math.ceil(allTopics.length / Math.max(weeksRemaining, 1));
    for (let week = 0; week < Math.min(weeksRemaining, 6); week++) {
        const weekTopics = allTopics.slice(week * topicsPerWeek, (week + 1) * topicsPerWeek);
        if (weekTopics.length > 0) {
            weeklyGoals.push(`Week ${week + 1}: Master ${weekTopics.join(', ')}`);
        }
    }
    if (weeksRemaining > 0) {
        weeklyGoals.push(`Final week: Full mock exams and comprehensive review`);
    }
    return {
        examType,
        examDate,
        daysRemaining,
        dailySchedule,
        topicsIdentified,
        weeklyGoals
    };
}
