import { Request, Response } from 'express';
export declare const generateThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getThreads: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const previewThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=threadController.d.ts.map