#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema, ErrorCode, McpError, } from '@modelcontextprotocol/sdk/types.js';
import { initDb } from './db.js';
import { setExam, getDailySession, answerQuestion, startMockExam, submitMockExam, getReadiness, getWeakAreas, } from './tools.js';
const server = new Server({
    name: 'exam-prep-mcp',
    version: '0.1.0',
}, {
    capabilities: {
        tools: {},
    },
});
// ─── List Tools ───────────────────────────────────────────────────────────────
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'set_exam',
                description: 'Configure an exam for a student profile. Seeds question cards and generates a study plan.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Unique identifier for the student (e.g., "alice", "student-001")',
                        },
                        examType: {
                            type: 'string',
                            enum: [
                                'AP_Biology', 'AP_Chemistry', 'AP_US_History', 'AP_World_History',
                                'AP_Physics', 'AP_Calculus', 'AP_Statistics', 'AP_English',
                                'AP_Economics', 'SAT_Math', 'SAT_Reading', 'SAT_Writing',
                                'MCAT', 'LSAT', 'GRE',
                            ],
                            description: 'Type of exam to prepare for',
                        },
                        examDate: {
                            type: 'string',
                            description: 'Exam date in YYYY-MM-DD format (e.g., "2025-05-15")',
                        },
                        currentLevel: {
                            type: 'string',
                            enum: ['beginner', 'intermediate', 'advanced'],
                            description: 'Current knowledge level of the student',
                        },
                    },
                    required: ['profileId', 'examType', 'examDate', 'currentLevel'],
                },
            },
            {
                name: 'get_daily_session',
                description: 'Get today\'s personalized practice questions based on spaced repetition scheduling.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Student profile ID',
                        },
                    },
                    required: ['profileId'],
                },
            },
            {
                name: 'answer_question',
                description: 'Submit an answer to a practice question. Updates FSRS scheduling and topic stats.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Student profile ID',
                        },
                        cardId: {
                            type: 'string',
                            description: 'The card ID from get_daily_session or start_mock_exam',
                        },
                        answer: {
                            type: 'string',
                            description: 'The student\'s answer (for multiple choice: "A", "B", "C", or "D")',
                        },
                        rating: {
                            type: 'number',
                            enum: [1, 2, 3, 4],
                            description: 'Optional manual difficulty rating: 1=Again, 2=Hard, 3=Good, 4=Easy',
                        },
                    },
                    required: ['profileId', 'cardId', 'answer'],
                },
            },
            {
                name: 'start_mock_exam',
                description: 'Begin a timed full-length practice exam simulating real exam conditions.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Student profile ID',
                        },
                    },
                    required: ['profileId'],
                },
            },
            {
                name: 'submit_mock_exam',
                description: 'Submit all answers for a mock exam and receive scoring and analysis.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        sessionId: {
                            type: 'string',
                            description: 'Session ID from start_mock_exam',
                        },
                        answers: {
                            type: 'array',
                            description: 'Array of answers for each question',
                            items: {
                                type: 'object',
                                properties: {
                                    cardId: { type: 'string', description: 'Card ID' },
                                    answer: { type: 'string', description: 'Student\'s answer' },
                                },
                                required: ['cardId', 'answer'],
                            },
                        },
                    },
                    required: ['sessionId', 'answers'],
                },
            },
            {
                name: 'get_readiness',
                description: 'Get a comprehensive readiness report with score, grade estimate, trends, and recommendations.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Student profile ID',
                        },
                    },
                    required: ['profileId'],
                },
            },
            {
                name: 'get_weak_areas',
                description: 'Identify topics with low accuracy that need focused study.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: {
                            type: 'string',
                            description: 'Student profile ID',
                        },
                    },
                    required: ['profileId'],
                },
            },
        ],
    };
});
// ─── Call Tool ────────────────────────────────────────────────────────────────
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    if (!args) {
        throw new McpError(ErrorCode.InvalidParams, 'No arguments provided');
    }
    try {
        let result;
        switch (name) {
            case 'set_exam':
                result = await setExam(args);
                break;
            case 'get_daily_session':
                result = await getDailySession(args);
                break;
            case 'answer_question':
                result = await answerQuestion(args);
                break;
            case 'start_mock_exam':
                result = await startMockExam(args);
                break;
            case 'submit_mock_exam':
                result = await submitMockExam(args);
                break;
            case 'get_readiness':
                result = await getReadiness(args);
                break;
            case 'get_weak_areas':
                result = await getWeakAreas(args);
                break;
            default:
                throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof McpError) {
            throw error;
        }
        const message = error instanceof Error ? error.message : String(error);
        throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${message}`);
    }
});
// ─── Start Server ─────────────────────────────────────────────────────────────
async function main() {
    // Initialize database
    initDb();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    // Log to stderr so stdout remains clean for MCP protocol
    process.stderr.write('exam-prep-mcp server started\n');
}
main().catch((error) => {
    process.stderr.write(`Fatal error: ${error}\n`);
    process.exit(1);
});
