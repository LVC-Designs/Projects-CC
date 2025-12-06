import { Thread } from '../types';
interface LinkedInProfile {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string;
}
export declare class LinkedInService {
    private accessToken;
    constructor(accessToken: string);
    postThread(thread: Thread): Promise<string>;
    getProfile(): Promise<LinkedInProfile>;
    getPostAnalytics(postId: string): Promise<any>;
    static getOAuthUrl(state: string): Promise<string>;
    static getAccessToken(code: string, state: string): Promise<{
        access_token: string;
        expires_in: number;
    }>;
    private formatThreadForLinkedIn;
    verifyCredentials(): Promise<LinkedInProfile>;
}
export {};
//# sourceMappingURL=linkedinService.d.ts.map