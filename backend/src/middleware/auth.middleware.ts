import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env.js';

type AuthTokenPayload = JwtPayload & {
    email?: string;
    role?: string;
    idJemaat?: number | null;
};

function readToken(request: Request, response: Response): AuthTokenPayload | null {
    const authorization = request.header('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        response.status(401).json({ message: 'Token autentikasi diperlukan.' });
        return null;
    }

    try {
        const payload = jwt.verify(authorization.slice('Bearer '.length), env.jwtSecret) as AuthTokenPayload;
        const userId = Number(payload.sub);
        if (!Number.isInteger(userId) || typeof payload.email !== 'string' || (payload.role !== 'ADMIN' && payload.role !== 'JEMAAT')) {
            response.status(401).json({ message: 'Token autentikasi tidak valid.' });
            return null;
        }
        request.user = { id: userId, email: payload.email, role: payload.role, idJemaat: typeof payload.idJemaat === 'number' ? payload.idJemaat : null };
        return payload;
    } catch {
        response.status(401).json({ message: 'Token autentikasi tidak valid atau kedaluwarsa.' });
        return null;
    }
}

export function requireAdmin(
    request: Request,
    response: Response,
    next: NextFunction
): void {
    if (!readToken(request, response) || request.user?.role !== 'ADMIN') {
        if (request.user) response.status(403).json({ message: 'Akses admin diperlukan.' });
        return;
    }
    request.admin = { id: request.user.id, email: request.user.email, role: 'ADMIN' };
    next();
}

export function requireJemaat(request: Request, response: Response, next: NextFunction): void {
    if (!readToken(request, response) || request.user?.role !== 'JEMAAT' || !request.user.idJemaat) {
        if (request.user) response.status(403).json({ message: 'Akses jemaat diperlukan.' });
        return;
    }
    next();
}
