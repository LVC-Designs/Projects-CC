"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkedInService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../utils/config");
class LinkedInService {
    constructor(accessToken) {
        this.accessToken = accessToken;
    }
    async postThread(thread) {
        try {
            const profile = await this.getProfile();
            const postContent = this.formatThreadForLinkedIn(thread);
            const postData = {
                author: `urn:li:person:${profile.id}`,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: {
                            text: postContent,
                        },
                        shareMediaCategory: 'NONE',
                    },
                },
                visibility: {
                    'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
                },
            };
            const response = await axios_1.default.post('https://api.linkedin.com/v2/ugcPosts', postData, {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json',
                    'X-Restli-Protocol-Version': '2.0.0',
                },
            });
            return response.data.id;
        }
        catch (error) {
            throw new Error(`Failed to post LinkedIn thread: ${error.response?.data?.message || error.message}`);
        }
    }
    async getProfile() {
        try {
            const response = await axios_1.default.get('https://api.linkedin.com/v2/people/~', {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                },
            });
            const data = response.data;
            return {
                id: data.id,
                firstName: data.firstName?.localized?.en_US || '',
                lastName: data.lastName?.localized?.en_US || '',
                profilePicture: data.profilePicture?.['displayImage~']?.elements?.[0]?.identifiers?.[0]?.identifier,
            };
        }
        catch (error) {
            throw new Error(`Failed to get LinkedIn profile: ${error.response?.data?.message || error.message}`);
        }
    }
    async getPostAnalytics(postId) {
        try {
            const response = await axios_1.default.get(`https://api.linkedin.com/v2/socialActions/${postId}`, {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                },
            });
            return {
                likes: response.data.likesSummary?.totalLikes || 0,
                comments: response.data.commentsSummary?.totalComments || 0,
                shares: response.data.sharesSummary?.totalShares || 0,
            };
        }
        catch (error) {
            console.warn('Could not fetch LinkedIn analytics:', error.message);
            return {
                likes: 0,
                comments: 0,
                shares: 0,
            };
        }
    }
    static async getOAuthUrl(state) {
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: config_1.config.linkedin.clientId,
            redirect_uri: 'https://your-domain.com/api/auth/linkedin/callback',
            state,
            scope: 'r_liteprofile r_emailaddress w_member_social',
        });
        return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
    }
    static async getAccessToken(code, state) {
        try {
            const response = await axios_1.default.post('https://www.linkedin.com/oauth/v2/accessToken', {
                grant_type: 'authorization_code',
                code,
                redirect_uri: 'https://your-domain.com/api/auth/linkedin/callback',
                client_id: config_1.config.linkedin.clientId,
                client_secret: config_1.config.linkedin.clientSecret,
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`Failed to get LinkedIn access token: ${error.response?.data?.error_description || error.message}`);
        }
    }
    formatThreadForLinkedIn(thread) {
        let content = '';
        content += `🧵 THREAD: ${thread.paper_title || 'Research Insights'}\n\n`;
        content += `${thread.hook_tweet}\n\n`;
        thread.content.forEach((tweet, index) => {
            content += `${index + 1}/ ${tweet.text}\n\n`;
        });
        content += `${thread.credits_tweet}\n\n`;
        if (thread.hashtags.length > 0) {
            content += thread.hashtags.join(' ');
        }
        if (content.length > 3000) {
            content = content.substring(0, 2950) + '... [continued in comments]';
        }
        return content;
    }
    async verifyCredentials() {
        return this.getProfile();
    }
}
exports.LinkedInService = LinkedInService;
//# sourceMappingURL=linkedinService.js.map