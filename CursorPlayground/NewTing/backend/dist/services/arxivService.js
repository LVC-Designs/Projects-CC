"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArxivService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../utils/config");
class ArxivService {
    static async fetchPaper(arxivId) {
        try {
            const cleanId = this.cleanArxivId(arxivId);
            const url = `${config_1.config.apis.arxiv}?id=${cleanId}`;
            const response = await axios_1.default.get(url, {
                headers: {
                    'User-Agent': 'Academic-Paper-Thread-Converter/1.0',
                },
            });
            const xmlData = response.data;
            return this.parseArxivXML(xmlData);
        }
        catch (error) {
            throw new Error(`Failed to fetch ArXiv paper: ${error.message}`);
        }
    }
    static async fetchPDF(arxivId) {
        try {
            const cleanId = this.cleanArxivId(arxivId);
            const pdfUrl = `https://arxiv.org/pdf/${cleanId}.pdf`;
            const response = await axios_1.default.get(pdfUrl, {
                responseType: 'arraybuffer',
                headers: {
                    'User-Agent': 'Academic-Paper-Thread-Converter/1.0',
                },
            });
            return Buffer.from(response.data);
        }
        catch (error) {
            throw new Error(`Failed to fetch ArXiv PDF: ${error.message}`);
        }
    }
    static cleanArxivId(arxivId) {
        arxivId = arxivId.replace(/^(arxiv:|arXiv:)/i, '');
        if (arxivId.includes('arxiv.org')) {
            const match = arxivId.match(/(?:abs|pdf)\/(.+?)(?:\.pdf)?$/);
            if (match) {
                arxivId = match[1];
            }
        }
        return arxivId;
    }
    static parseArxivXML(xmlData) {
        const entryMatch = xmlData.match(/<entry>([\s\S]*?)<\/entry>/);
        if (!entryMatch) {
            throw new Error('Invalid ArXiv response: no entry found');
        }
        const entry = entryMatch[1];
        const id = this.extractXMLValue(entry, 'id');
        const title = this.extractXMLValue(entry, 'title').replace(/\s+/g, ' ').trim();
        const abstract = this.extractXMLValue(entry, 'summary').replace(/\s+/g, ' ').trim();
        const published = this.extractXMLValue(entry, 'published');
        const updated = this.extractXMLValue(entry, 'updated');
        const authors = [];
        const authorMatches = entry.match(/<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g);
        if (authorMatches) {
            for (const authorMatch of authorMatches) {
                const nameMatch = authorMatch.match(/<name>(.*?)<\/name>/);
                if (nameMatch) {
                    authors.push(nameMatch[1].trim());
                }
            }
        }
        const categories = [];
        const categoryMatches = entry.match(/<category term="([^"]+)"/g);
        if (categoryMatches) {
            for (const categoryMatch of categoryMatches) {
                const termMatch = categoryMatch.match(/term="([^"]+)"/);
                if (termMatch) {
                    categories.push(termMatch[1]);
                }
            }
        }
        const doiMatch = entry.match(/<arxiv:doi[^>]*>(.*?)<\/arxiv:doi>/);
        const doi = doiMatch ? doiMatch[1].trim() : undefined;
        const arxivId = id.split('/').pop()?.replace('v\\d+$', '') || '';
        const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
        return {
            id: arxivId,
            title,
            authors,
            abstract,
            published,
            updated,
            doi,
            pdfUrl,
            categories,
        };
    }
    static extractXMLValue(xml, tag) {
        const regex = new RegExp(`<${tag}[^>]*>(.*?)<\/${tag}>`, 's');
        const match = xml.match(regex);
        return match ? match[1].trim() : '';
    }
    static isValidArxivId(id) {
        const cleanId = this.cleanArxivId(id);
        const oldFormat = /^\d{4}\.\d{4}$/;
        const newFormat = /^\d{4}\.\d{4,5}(v\d+)?$/;
        return oldFormat.test(cleanId) || newFormat.test(cleanId);
    }
}
exports.ArxivService = ArxivService;
//# sourceMappingURL=arxivService.js.map