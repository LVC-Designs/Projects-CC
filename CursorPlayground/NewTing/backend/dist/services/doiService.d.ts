export interface DOIPaper {
    doi: string;
    title: string;
    authors: string[];
    abstract?: string;
    published: string;
    journal?: string;
    volume?: string;
    issue?: string;
    pages?: string;
    url?: string;
}
export declare class DOIService {
    static fetchPaper(doi: string): Promise<DOIPaper>;
    private static cleanDOI;
    private static parseCrossRefWork;
    private static formatDate;
    static isValidDOI(doi: string): boolean;
    static fetchFullTextPDF(doi: string): Promise<Buffer | null>;
}
//# sourceMappingURL=doiService.d.ts.map