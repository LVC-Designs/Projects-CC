import { Request, Response, RequestHandler } from 'express';
export declare const uploadPDF: RequestHandler;
export declare const createPaper: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const fetchArxivPaper: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const fetchDOIPaper: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getUserPapers: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getPaper: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=paperController.d.ts.map