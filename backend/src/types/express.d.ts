declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                email: string;
                role: 'ADMIN' | 'JEMAAT';
                idJemaat: number | null;
            };
            admin?: {
                id: number;
                email: string;
                role: 'ADMIN';
            };
        }
    }
}

export {};
