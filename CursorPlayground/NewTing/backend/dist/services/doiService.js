"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DOIService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../utils/config");
class DOIService {
    static async fetchPaper(doi) {
        try {
            const cleanDOI = this.cleanDOI(doi);
            const url = `${config_1.config.apis.crossref}/${cleanDOI}`;
            const response = await axios_1.default.get(url, {
                headers: {
                    'User-Agent': 'Academic-Paper-Thread-Converter/1.0 (mailto:contact@example.com)',
                    'Accept': 'application/json',
                },
            });
            const work = response.data.message;
            return this.parseCrossRefWork(work);
        }
        catch (error) {
            if (error.response?.status === 404) {
                throw new Error(`DOI not found: ${doi}`);
            }
            throw new Error(`Failed to fetch DOI paper: ${error.message}`);
        }
    }
    static cleanDOI(doi) {
        doi = doi.replace(/^(doi:|DOI:)/i, '');
        if (doi.includes('doi.org')) {
            const match = doi.match(/doi\.org\/(.+)$/);
            if (match) {
                doi = match[1];
            }
        }
        return doi;
    }
    static parseCrossRefWork(work) {
        const title = work.title?.[0] || 'Untitled';
        const authors = [];
        if (work.author) {
            for (const author of work.author) {
                if (author.given && author.family) {
                    authors.push(`${author.given} ${author.family}`);
                }
                else if (author.name) {
                    authors.push(author.name);
                }
            }
        }
        const abstract = work.abstract || undefined;
        const published = this.formatDate(work.published?.['date-parts']?.[0]);
        const journal = work['container-title']?.[0];
        const volume = work.volume;
        const issue = work.issue;
        const pages = work.page;
        const url = work.URL;
        return {
            doi: work.DOI,
            title,
            authors,
            abstract,
            published,
            journal,
            volume,
            issue,
            pages,
            url,
        };
    }
    static formatDate(dateParts) {
        if (!dateParts || dateParts.length === 0) {
            return '';
        }
        const [year, month, day] = dateParts;
        const date = new Date(year, (month || 1) - 1, day || 1);
        return date.toISOString().split('T')[0];
    }
    static isValidDOI(doi) {
        const cleanDOI = this.cleanDOI(doi);
        const doiPattern = /^10\.\d{4,}\/[^\s]+$/;
        return doiPattern.test(cleanDOI);
    }
    static async fetchFullTextPDF(doi) {
        try {
            const paper = await this.fetchPaper(doi);
            if (paper.url) {
                const response = await axios_1.default.get(paper.url, {
                    headers: {
                        'User-Agent': 'Academic-Paper-Thread-Converter/1.0',
                        'Accept': 'application/pdf',
                    },
                    responseType: 'arraybuffer',
                    timeout: 30000,
                });
                if (response.headers['content-type']?.includes('application/pdf')) {
                    return Buffer.from(response.data);
                }
            }
            return null;
        }
        catch (error) {
            console.warn(`Could not fetch PDF for DOI ${doi}:`, error.message);
            return null;
        }
    }
}
exports.DOIService = DOIService;
//# sourceMappingURL=doiService.js.map