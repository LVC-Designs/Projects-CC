"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, morgan_1.default)('combined'));
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '50mb' }));
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Mock API endpoints for testing
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (email && password) {
        res.json({
            message: 'Login successful',
            token: 'mock-jwt-token-12345',
            user: {
                id: 'user-123',
                email: email,
                created_at: new Date().toISOString(),
            },
        });
    }
    else {
        res.status(400).json({ error: 'Email and password are required' });
    }
});
app.post('/api/auth/register', (req, res) => {
    const { email, password } = req.body;
    if (email && password) {
        res.json({
            message: 'User registered successfully',
            token: 'mock-jwt-token-12345',
            user: {
                id: 'user-123',
                email: email,
                created_at: new Date().toISOString(),
            },
        });
    }
    else {
        res.status(400).json({ error: 'Email and password are required' });
    }
});
app.get('/api/papers', (req, res) => {
    res.json({
        papers: [
            {
                id: 'paper-1',
                title: 'Deep Learning for Natural Language Processing',
                authors: ['John Smith', 'Jane Doe'],
                processing_status: 'completed',
                created_at: new Date().toISOString(),
            },
            {
                id: 'paper-2',
                title: 'Quantum Computing Applications in Machine Learning',
                authors: ['Alice Johnson', 'Bob Wilson'],
                processing_status: 'completed',
                created_at: new Date().toISOString(),
            },
        ],
        pagination: {
            page: 1,
            limit: 10,
            total: 2,
            totalPages: 1,
        },
    });
});
app.get('/api/threads', (req, res) => {
    res.json({
        threads: [
            {
                id: 'thread-1',
                paper_title: 'Deep Learning for Natural Language Processing',
                version_type: 'standard',
                total_tweets: 12,
                posted_at: null,
                created_at: new Date().toISOString(),
            },
            {
                id: 'thread-2',
                paper_title: 'Quantum Computing Applications in Machine Learning',
                version_type: 'deep',
                total_tweets: 18,
                posted_at: new Date().toISOString(),
                created_at: new Date().toISOString(),
            },
        ],
    });
});
app.get('/api/threads/:id', (req, res) => {
    const { id } = req.params;
    res.json({
        thread: {
            id: id,
            paper_id: 'paper-1',
            paper_title: 'Deep Learning for Natural Language Processing',
            paper_authors: ['John Smith', 'Jane Doe'],
            version_type: 'standard',
            target_audience: 'general',
            hook_tweet: '🧵 THREAD: New breakthrough in deep learning for NLP! This research changes everything we know about language models. Here\'s what you need to know 👇',
            content: [
                {
                    id: 'tweet-1',
                    text: '1/ Traditional NLP models struggle with context understanding. This new approach solves that by introducing a novel attention mechanism.',
                    order: 1,
                    character_count: 146,
                },
                {
                    id: 'tweet-2',
                    text: '2/ The key innovation is a hierarchical attention system that processes text at multiple levels - words, sentences, and paragraphs simultaneously.',
                    order: 2,
                    character_count: 156,
                },
                {
                    id: 'tweet-3',
                    text: '3/ Results show 23% improvement in accuracy on standard benchmarks compared to BERT and GPT models. This is huge for the field! 📊',
                    order: 3,
                    character_count: 139,
                },
            ],
            credits_tweet: '🔗 Read the full paper: arxiv.org/abs/2024.01234 by @johnsmith_ai @janedoe_research\n\n#MachineLearning #NLP #DeepLearning #AI',
            hashtags: ['#MachineLearning', '#NLP', '#DeepLearning', '#AI', '#AcademicTwitter'],
            total_tweets: 5,
            estimated_read_time: 2,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
    });
});
app.post('/api/papers/upload', (req, res) => {
    res.json({
        message: 'Paper uploaded and processed successfully',
        paper: {
            id: 'paper-new',
            title: 'Uploaded Paper Title',
            authors: ['Research Author'],
            processing_status: 'completed',
            created_at: new Date().toISOString(),
        },
    });
});
app.post('/api/threads/generate', (req, res) => {
    const { paper_id, version_type = 'standard', target_audience = 'general' } = req.body;
    res.json({
        message: 'Thread generated successfully',
        thread: {
            id: 'thread-new',
            paper_id: paper_id,
            version_type: version_type,
            target_audience: target_audience,
            hook_tweet: '🧵 THREAD: Exciting new research findings! This study reveals fascinating insights. Let me break it down for you 👇',
            content: [
                {
                    id: 'tweet-1',
                    text: '1/ The research tackles a fundamental problem that has puzzled scientists for decades.',
                    order: 1,
                    character_count: 98,
                },
                {
                    id: 'tweet-2',
                    text: '2/ Using innovative methodology, the team discovered surprising patterns in their data.',
                    order: 2,
                    character_count: 95,
                },
            ],
            credits_tweet: '🔗 Full paper link coming soon! Great work by the research team.\n\n#Research #Science #Innovation',
            hashtags: ['#Research', '#Science', '#Innovation', '#AcademicTwitter'],
            total_tweets: 4,
            estimated_read_time: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
    });
});
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error' });
});
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
});
exports.default = app;
