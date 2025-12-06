export interface ArxivPaper {
    id: string;
    title: string;
    authors: string[];
    abstract: string;
    published: string;
    updated: string;
    doi?: string;
    pdfUrl: string;
    categories: string[];
}
export declare class ArxivService {
    static fetchPaper(arxivId: string): Promise<ArxivPaper>;
    static fetchPDF(arxivId: string): Promise<Buffer>;
    private static cleanArxivId;
    private static parseArxivXML;
    private static extractXMLValue;
    static isValidArxivId(id: string): boolean;
}
//# sourceMappingURL=arxivService.d.ts.map