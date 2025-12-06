import { Paper, Thread, ThreadGenerationRequest } from '../types';
export declare class ThreadGenerationService {
    private openai;
    constructor();
    generateThread(paper: Paper, request: ThreadGenerationRequest): Promise<Thread>;
    private getSystemPrompt;
    private buildPrompt;
    private parseThreadResponse;
    private generateHashtags;
    private getDefaultHashtags;
    private truncateText;
    saveThread(threadData: Partial<Thread>): Promise<Thread>;
    getThreadsByPaperId(paperId: string): Promise<Thread[]>;
    updateThread(threadId: string, updates: Partial<Thread>): Promise<Thread>;
}
//# sourceMappingURL=threadGenerationService.d.ts.map