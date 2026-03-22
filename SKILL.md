# exam-prep-mcp

Trigger: when user mentions studying for AP exams, SAT, MCAT, LSAT, GRE, finals, or any exam preparation.

## What This Does

`exam-prep-mcp` is an MCP server that provides AI-powered exam preparation with FSRS-5 spaced repetition. It maintains a SQLite database of practice questions, tracks student performance, schedules reviews at optimal intervals, runs mock exams, and generates readiness reports.

Key capabilities:
- Personalized spaced repetition scheduling (FSRS-5 algorithm)
- 50+ real practice questions across AP Biology, AP Chemistry, AP US History, SAT Math
- Adaptive study plans based on exam date and student level
- Full-length timed mock exams
- Topic-level performance tracking and weak area detection
- Readiness scores with grade estimates (AP 1-5, SAT scores, etc.)

## Available MCP Tools

### 1. `set_exam`
Configure exam prep for a student. Seeds practice cards and generates a daily study plan.
- Required: `profileId`, `examType`, `examDate` (YYYY-MM-DD), `currentLevel` (beginner/intermediate/advanced)

### 2. `get_daily_session`
Fetch today's practice questions, selected by FSRS scheduling (due cards + new cards to hit 10-15 questions).
- Required: `profileId`

### 3. `answer_question`
Submit a student answer, evaluate correctness, apply FSRS scheduling, and check for weak area alerts.
- Required: `profileId`, `cardId`, `answer`
- Optional: `rating` (1=Again, 2=Hard, 3=Good, 4=Easy)

### 4. `start_mock_exam`
Begin a full-length timed mock exam. Returns all questions and a session ID.
- Required: `profileId`

### 5. `submit_mock_exam`
Grade a completed mock exam. Returns score, grade estimate, topic breakdown, readiness update.
- Required: `sessionId`, `answers` (array of `{cardId, answer}`)

### 6. `get_readiness`
Get overall readiness score (0-100), strong/weak topics, performance trend, and grade estimate.
- Required: `profileId`

### 7. `get_weak_areas`
List topics with accuracy below 60%, ranked by most urgent, with a suggested focus plan.
- Required: `profileId`

## Supported Exam Types

- `AP_Biology`, `AP_Chemistry`, `AP_US_History`, `AP_World_History`
- `AP_Physics`, `AP_Calculus`, `AP_Statistics`, `AP_English`, `AP_Economics`
- `SAT_Math`, `SAT_Reading`, `SAT_Writing`
- `MCAT`, `LSAT`, `GRE`

## Quick Start

When a user asks to prepare for an exam:

1. **Set up** with `set_exam`:
   ```
   profileId: "student" (or their name)
   examType: "AP_Chemistry"
   examDate: "2025-05-15"
   currentLevel: "intermediate"
   ```

2. **Daily practice** with `get_daily_session` → present questions → `answer_question` for each response

3. **Check progress** with `get_readiness` and `get_weak_areas`

4. **Mock exams** with `start_mock_exam` → collect all answers → `submit_mock_exam`

## Usage Pattern

- Use `profileId` consistently to track one student's progress across sessions
- Always call `set_exam` first before any other tool
- For multiple choice questions, accept "A", "B", "C", or "D" as the answer
- For free response, keyword matching is used — encourage complete sentences
- The FSRS algorithm handles scheduling automatically; just answer questions consistently
