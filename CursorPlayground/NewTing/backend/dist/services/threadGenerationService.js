"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThreadGenerationService = void 0;
const openai_1 = __importDefault(require("openai"));
const config_1 = require("../utils/config");
const models_1 = __importDefault(require("../models"));
class ThreadGenerationService {
    constructor() {
        this.openai = new openai_1.default({
            apiKey: config_1.config.openai.apiKey,
        });
    }
    async generateThread(paper, request) {
        try {
            const { sections, content_text } = paper;
            const { version_type, target_audience } = request;
            const prompt = this.buildPrompt(paper, version_type, target_audience);
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: this.getSystemPrompt(version_type, target_audience),
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_tokens: 4000,
            });
            const response = completion.choices[0].message?.content;
            if (!response) {
                throw new Error('No response from OpenAI');
            }
            const threadData = this.parseThreadResponse(response, paper);
            const hashtags = await this.generateHashtags(paper, target_audience);
            return {
                ...threadData,
                paper_id: paper.id,
                version_type,
                target_audience,
                hashtags,
                created_at: new Date(),
                updated_at: new Date(),
            };
        }
        catch (error) {
            throw new Error(`Failed to generate thread: ${error.message}`);
        }
    }
    getSystemPrompt(version_type, target_audience) {
        const lengthGuide = {
            quick: '5-7 tweets',
            standard: '10-15 tweets',
            deep: '20+ tweets',
        };
        const audienceGuide = {
            general: 'Use simple language, avoid jargon, focus on practical implications',
            academic: 'Use technical terms when appropriate, maintain academic rigor',
            specialist: 'Use field-specific terminology, assume domain knowledge',
        };
        return `You are an expert at converting academic papers into engaging Twitter threads.

TASK: Create a ${lengthGuide[version_type]} Twitter thread for a ${target_audience} audience.

AUDIENCE GUIDELINES: ${audienceGuide[target_audience]}

THREAD STRUCTURE:
1. Hook tweet: Start with the most surprising/important finding
2. Context tweets: Brief background and why this matters
3. Key findings: Break down main results
4. Implications: What this means practically
5. Credits: Tag authors and link to paper

TWEET GUIDELINES:
- Each tweet max 280 characters
- Use clear, engaging language
- Include relevant emojis sparingly
- Create smooth transitions between tweets
- End with a strong call-to-action or insight

FORMATTING:
Return your response as JSON with this structure:
{
  "hook_tweet": "Opening tweet text",
  "tweets": [
    {"text": "Tweet 1 text", "order": 1},
    {"text": "Tweet 2 text", "order": 2}
  ],
  "credits_tweet": "Final tweet with credits"
}`;
    }
    buildPrompt(paper, version_type, target_audience) {
        const { title, authors, abstract, sections } = paper;
        let prompt = `PAPER TITLE: ${title}\n\n`;
        prompt += `AUTHORS: ${authors.join(', ')}\n\n`;
        if (abstract) {
            prompt += `ABSTRACT: ${abstract}\n\n`;
        }
        if (sections) {
            const sectionData = typeof sections === 'string' ? JSON.parse(sections) : sections;
            if (sectionData.introduction) {
                prompt += `INTRODUCTION: ${this.truncateText(sectionData.introduction, 500)}\n\n`;
            }
            if (sectionData.methods) {
                prompt += `METHODS: ${this.truncateText(sectionData.methods, 300)}\n\n`;
            }
            if (sectionData.results) {
                prompt += `RESULTS: ${this.truncateText(sectionData.results, 500)}\n\n`;
            }
            if (sectionData.discussion) {
                prompt += `DISCUSSION: ${this.truncateText(sectionData.discussion, 400)}\n\n`;
            }
            if (sectionData.conclusion) {
                prompt += `CONCLUSION: ${this.truncateText(sectionData.conclusion, 300)}\n\n`;
            }
        }
        prompt += `Please create an engaging ${version_type} Twitter thread that captures the essence of this research for a ${target_audience} audience.`;
        return prompt;
    }
    parseThreadResponse(response, paper) {
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in response');
            }
            const threadData = JSON.parse(jsonMatch[0]);
            const tweets = threadData.tweets.map((tweet, index) => ({
                id: `tweet-${index + 1}`,
                text: tweet.text,
                order: tweet.order || index + 1,
                character_count: tweet.text.length,
            }));
            return {
                id: '', // Will be set when saving to database
                hook_tweet: threadData.hook_tweet,
                credits_tweet: threadData.credits_tweet,
                content: tweets,
                total_tweets: tweets.length + 2, // +2 for hook and credits
                estimated_read_time: Math.ceil(tweets.length / 3), // Rough estimate: 3 tweets per minute
            };
        }
        catch (error) {
            throw new Error(`Failed to parse thread response: ${error.message}`);
        }
    }
    async generateHashtags(paper, target_audience) {
        try {
            const { title, abstract, content_text } = paper;
            const prompt = `Based on this academic paper, generate 5-8 relevant hashtags for a Twitter thread:

TITLE: ${title}
ABSTRACT: ${abstract || 'Not available'}

The hashtags should be:
- Relevant to the research topic
- Popular in academic Twitter
- Appropriate for ${target_audience} audience
- Include #AcademicTwitter and #Research

Return only the hashtags as a comma-separated list.`;
            const completion = await this.openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.5,
                max_tokens: 200,
            });
            const response = completion.choices[0].message?.content;
            if (!response) {
                return this.getDefaultHashtags();
            }
            const hashtags = response
                .split(',')
                .map(tag => tag.trim().replace(/^#/, ''))
                .filter(tag => tag.length > 0)
                .map(tag => `#${tag}`)
                .slice(0, 8);
            return hashtags.length > 0 ? hashtags : this.getDefaultHashtags();
        }
        catch (error) {
            console.warn('Failed to generate hashtags:', error.message);
            return this.getDefaultHashtags();
        }
    }
    getDefaultHashtags() {
        return ['#AcademicTwitter', '#Research', '#Science', '#Innovation'];
    }
    truncateText(text, maxLength) {
        if (text.length <= maxLength) {
            return text;
        }
        return text.substring(0, maxLength) + '...';
    }
    async saveThread(threadData) {
        try {
            const result = await models_1.default.query(`INSERT INTO threads
        (id, paper_id, version_type, content, hashtags, hook_tweet, credits_tweet, total_tweets, estimated_read_time, target_audience)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`, [
                threadData.paper_id,
                threadData.version_type,
                JSON.stringify(threadData.content),
                threadData.hashtags,
                threadData.hook_tweet,
                threadData.credits_tweet,
                threadData.total_tweets,
                threadData.estimated_read_time,
                threadData.target_audience,
            ]);
            return result.rows[0];
        }
        catch (error) {
            throw new Error(`Failed to save thread: ${error.message}`);
        }
    }
    async getThreadsByPaperId(paperId) {
        try {
            const result = await models_1.default.query('SELECT * FROM threads WHERE paper_id = $1 ORDER BY created_at DESC', [paperId]);
            return result.rows.map(row => ({
                ...row,
                content: JSON.parse(row.content),
            }));
        }
        catch (error) {
            throw new Error(`Failed to get threads: ${error.message}`);
        }
    }
    async updateThread(threadId, updates) {
        try {
            const setClause = [];
            const values = [];
            let valueIndex = 1;
            if (updates.content) {
                setClause.push(`content = $${valueIndex}`);
                values.push(JSON.stringify(updates.content));
                valueIndex++;
            }
            if (updates.hashtags) {
                setClause.push(`hashtags = $${valueIndex}`);
                values.push(updates.hashtags);
                valueIndex++;
            }
            if (updates.hook_tweet) {
                setClause.push(`hook_tweet = $${valueIndex}`);
                values.push(updates.hook_tweet);
                valueIndex++;
            }
            if (updates.credits_tweet) {
                setClause.push(`credits_tweet = $${valueIndex}`);
                values.push(updates.credits_tweet);
                valueIndex++;
            }
            if (setClause.length === 0) {
                throw new Error('No updates provided');
            }
            setClause.push(`updated_at = CURRENT_TIMESTAMP`);
            values.push(threadId);
            const query = `
        UPDATE threads
        SET ${setClause.join(', ')}
        WHERE id = $${valueIndex}
        RETURNING *
      `;
            const result = await models_1.default.query(query, values);
            if (result.rows.length === 0) {
                throw new Error('Thread not found');
            }
            return {
                ...result.rows[0],
                content: JSON.parse(result.rows[0].content),
            };
        }
        catch (error) {
            throw new Error(`Failed to update thread: ${error.message}`);
        }
    }
}
exports.ThreadGenerationService = ThreadGenerationService;
//# sourceMappingURL=threadGenerationService.js.map