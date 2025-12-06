import { PaperSections, Figure } from '../types';
export declare class PDFService {
    static processPDF(filePath: string): Promise<{
        text: string;
        sections: PaperSections;
        figures: Figure[];
        metadata: any;
    }>;
    private static extractSections;
    private static extractFigures;
    static extractTitle(text: string): string;
    static extractAuthors(text: string): string[];
}
//# sourceMappingURL=pdfService.d.ts.map