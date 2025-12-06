"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwitterService = void 0;
const twitter_api_v2_1 = require("twitter-api-v2");
const config_1 = require("../utils/config");
class TwitterService {
    constructor(accessToken, accessTokenSecret) {
        this.client = new twitter_api_v2_1.TwitterApi({
            appKey: config_1.config.twitter.apiKey,
            appSecret: config_1.config.twitter.apiSecret,
            accessToken: accessToken || config_1.config.twitter.accessToken,
            accessSecret: accessTokenSecret || config_1.config.twitter.accessTokenSecret,
        });
    }
    async postThread(thread, tweetInterval = 45) {
        try {
            const tweetIds = [];
            let previousTweetId;
            const hookTweet = await this.client.v2.tweet({
                text: this.formatTweetText(thread.hook_tweet, thread.hashtags, true),
            });
            tweetIds.push(hookTweet.data.id);
            previousTweetId = hookTweet.data.id;
            await this.delay(tweetInterval * 1000);
            for (const [index, tweet] of thread.content.entries()) {
                const tweetText = this.formatTweetText(tweet.text, [], false);
                const response = await this.client.v2.tweet({
                    text: tweetText,
                    reply: {
                        in_reply_to_tweet_id: previousTweetId,
                    },
                });
                tweetIds.push(response.data.id);
                previousTweetId = response.data.id;
                if (index < thread.content.length - 1) {
                    await this.delay(tweetInterval * 1000);
                }
            }
            await this.delay(tweetInterval * 1000);
            const creditsTweet = await this.client.v2.tweet({
                text: this.formatTweetText(thread.credits_tweet, [], false),
                reply: {
                    in_reply_to_tweet_id: previousTweetId,
                },
            });
            tweetIds.push(creditsTweet.data.id);
            return tweetIds;
        }
        catch (error) {
            throw new Error(`Failed to post Twitter thread: ${error.message}`);
        }
    }
    async getThreadAnalytics(tweetIds) {
        try {
            const metrics = await Promise.all(tweetIds.map(async (tweetId) => {
                const tweet = await this.client.v2.singleTweet(tweetId, {
                    'tweet.fields': ['public_metrics'],
                });
                return {
                    tweetId,
                    metrics: tweet.data.public_metrics,
                };
            }));
            const totalMetrics = metrics.reduce((acc, tweet) => {
                const m = tweet.metrics;
                return {
                    likes: acc.likes + (m?.like_count || 0),
                    retweets: acc.retweets + (m?.retweet_count || 0),
                    replies: acc.replies + (m?.reply_count || 0),
                    impressions: acc.impressions + (m?.impression_count || 0),
                };
            }, { likes: 0, retweets: 0, replies: 0, impressions: 0 });
            return {
                individual: metrics,
                total: totalMetrics,
                engagement_rate: totalMetrics.impressions > 0
                    ? ((totalMetrics.likes + totalMetrics.retweets + totalMetrics.replies) / totalMetrics.impressions) * 100
                    : 0,
            };
        }
        catch (error) {
            throw new Error(`Failed to get Twitter analytics: ${error.message}`);
        }
    }
    async getOAuthUrl() {
        try {
            const authLink = await this.client.generateAuthLink('https://your-domain.com/api/auth/twitter/callback');
            return {
                url: authLink.url,
                oauth_token: authLink.oauth_token,
                oauth_token_secret: authLink.oauth_token_secret,
            };
        }
        catch (error) {
            throw new Error(`Failed to generate Twitter OAuth URL: ${error.message}`);
        }
    }
    async getAccessToken(oauth_token, oauth_token_secret, oauth_verifier) {
        try {
            const loginResult = await this.client.login(oauth_verifier);
            return {
                accessToken: loginResult.accessToken,
                accessSecret: loginResult.accessSecret,
                userId: loginResult.userId,
                screenName: loginResult.screenName,
            };
        }
        catch (error) {
            throw new Error(`Failed to get Twitter access token: ${error.message}`);
        }
    }
    async verifyCredentials() {
        try {
            const user = await this.client.v2.me();
            return user.data;
        }
        catch (error) {
            throw new Error(`Failed to verify Twitter credentials: ${error.message}`);
        }
    }
    formatTweetText(text, hashtags = [], includeHashtags = false) {
        let formattedText = text.trim();
        if (includeHashtags && hashtags.length > 0) {
            const hashtagString = hashtags.join(' ');
            if (formattedText.length + hashtagString.length + 2 <= 280) {
                formattedText = `${formattedText}\n\n${hashtagString}`;
            }
            else {
                const availableSpace = 280 - formattedText.length - 2;
                const truncatedHashtags = this.truncateHashtags(hashtags, availableSpace);
                if (truncatedHashtags.length > 0) {
                    formattedText = `${formattedText}\n\n${truncatedHashtags}`;
                }
            }
        }
        return formattedText.substring(0, 280);
    }
    truncateHashtags(hashtags, maxLength) {
        let result = '';
        for (const hashtag of hashtags) {
            if (result.length + hashtag.length + 1 <= maxLength) {
                result += (result.length > 0 ? ' ' : '') + hashtag;
            }
            else {
                break;
            }
        }
        return result;
    }
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.TwitterService = TwitterService;
//# sourceMappingURL=twitterService.js.map