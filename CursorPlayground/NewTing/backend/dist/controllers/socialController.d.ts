import { Request, Response } from 'express';
export declare const publishThread: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getTwitterAuthUrl: (req: Request, res: Response) => Promise<void>;
export declare const handleTwitterCallback: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getLinkedInAuthUrl: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const handleLinkedInCallback: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getThreadAnalytics: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=socialController.d.ts.map