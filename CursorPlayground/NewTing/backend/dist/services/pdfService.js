"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFService = void 0;
const fs_1 = __importDefault(require("fs"));
const pdf_parse_1 = __importDefault(require("pdf-parse"));
class PDFService {
    static async processPDF(filePath) {
        try {
            const dataBuffer = fs_1.default.readFileSync(filePath);
            const pdfData = await (0, pdf_parse_1.default)(dataBuffer);
            const text = pdfData.text;
            const sections = this.extractSections(text);
            const figures = this.extractFigures(text, pdfData.numpages);
            const metadata = pdfData.info || {};
            return {
                text,
                sections,
                figures,
                metadata,
            };
        }
        catch (error) {
            throw new Error(`Failed to process PDF: ${error.message}`);
        }
    }
    static extractSections(text) {
        const sections = {};
        const sectionPatterns = {
            abstract: /(?:^|\n)\s*(?:ABSTRACT|Abstract)\s*\n([\s\S]*?)(?=\n\s*(?:INTRODUCTION|Introduction|KEYWORDS|Keywords|1\.|I\.|\n\n))/i,
            introduction: /(?:^|\n)\s*(?:INTRODUCTION|Introduction|1\.|I\.)\s*\n([\s\S]*?)(?=\n\s*(?:METHODS|METHOD|Methods|Method|MATERIALS|Materials|2\.|II\.|\n\n))/i,
            methods: /(?:^|\n)\s*(?:METHODS|METHOD|Methods|Method|MATERIALS|Materials|METHODOLOGY|Methodology|2\.|II\.)\s*\n([\s\S]*?)(?=\n\s*(?:RESULTS|Results|FINDINGS|Findings|3\.|III\.|\n\n))/i,
            results: /(?:^|\n)\s*(?:RESULTS|Results|FINDINGS|Findings|3\.|III\.)\s*\n([\s\S]*?)(?=\n\s*(?:DISCUSSION|Discussion|CONCLUSION|Conclusion|4\.|IV\.|\n\n))/i,
            discussion: /(?:^|\n)\s*(?:DISCUSSION|Discussion|4\.|IV\.)\s*\n([\s\S]*?)(?=\n\s*(?:CONCLUSION|Conclusion|REFERENCES|References|5\.|V\.|\n\n))/i,
            conclusion: /(?:^|\n)\s*(?:CONCLUSION|Conclusion|CONCLUSIONS|Conclusions|5\.|V\.)\s*\n([\s\S]*?)(?=\n\s*(?:REFERENCES|References|ACKNOWLEDGMENTS|Acknowledgments|6\.|VI\.|\n\n))/i,
            references: /(?:^|\n)\s*(?:REFERENCES|References|BIBLIOGRAPHY|Bibliography)\s*\n([\s\S]*?)$/i,
        };
        for (const [sectionName, pattern] of Object.entries(sectionPatterns)) {
            const match = text.match(pattern);
            if (match && match[1]) {
                sections[sectionName] = match[1].trim();
            }
        }
        return sections;
    }
    static extractFigures(text, numPages) {
        const figures = [];
        const figurePattern = /(?:Figure|Fig\.?|FIGURE|FIG\.?)\s*(\d+)[:\.\s]*([^\n]*)/gi;
        let match;
        let figureId = 1;
        while ((match = figurePattern.exec(text)) !== null) {
            const figureNumber = match[1];
            const caption = match[2].trim();
            figures.push({
                id: `fig-${figureId}`,
                caption: `Figure ${figureNumber}: ${caption}`,
                page: Math.ceil(figureId / 2), // Rough estimate
                bbox: {
                    x: 0,
                    y: 0,
                    width: 0,
                    height: 0,
                },
            });
            figureId++;
        }
        return figures;
    }
    static extractTitle(text) {
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        for (let i = 0; i < Math.min(lines.length, 10); i++) {
            const line = lines[i];
            if (line.length > 20 && line.length < 200 &&
                !line.toLowerCase().includes('abstract') &&
                !line.toLowerCase().includes('keywords') &&
                !line.toLowerCase().includes('university') &&
                !line.toLowerCase().includes('department') &&
                !line.match(/^\d+$/) &&
                !line.match(/^[A-Z\s,\.]{5,}$/)) {
                return line;
            }
        }
        return 'Untitled Paper';
    }
    static extractAuthors(text) {
        const authors = [];
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        const namePattern = /([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g;
        for (let i = 1; i < Math.min(lines.length, 15); i++) {
            const line = lines[i];
            if (line.toLowerCase().includes('abstract') ||
                line.toLowerCase().includes('keywords') ||
                line.toLowerCase().includes('introduction')) {
                break;
            }
            const matches = line.match(namePattern);
            if (matches) {
                for (const match of matches) {
                    if (match.length > 5 && match.length < 50 &&
                        !match.toLowerCase().includes('university') &&
                        !match.toLowerCase().includes('department') &&
                        !authors.includes(match)) {
                        authors.push(match);
                    }
                }
            }
        }
        return authors.slice(0, 10); // Limit to 10 authors
    }
}
exports.PDFService = PDFService;
//# sourceMappingURL=pdfService.js.map