import { Thread } from '../types';
export declare class TwitterService {
    private client;
    constructor(accessToken?: string, accessTokenSecret?: string);
    postThread(thread: Thread, tweetInterval?: number): Promise<string[]>;
    getThreadAnalytics(tweetIds: string[]): Promise<any>;
    getOAuthUrl(): Promise<{
        url: string;
        oauth_token: string;
        oauth_token_secret: string;
    }>;
    getAccessToken(oauth_token: string, oauth_token_secret: string, oauth_verifier: string): Promise<{
        accessToken: string;
        accessSecret: string;
        userId: string;
        screenName: string;
    }>;
    verifyCredentials(): Promise<any>;
    private formatTweetText;
    private truncateHashtags;
    private delay;
}
//# sourceMappingURL=twitterService.d.ts.map