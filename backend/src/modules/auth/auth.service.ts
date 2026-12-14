import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { pool } from '../../database/pool.js';

type AdminRow = {
    id_user: number;
    nama: string;
    email: string;
    password_hash: string;
    role: string;
    status: string;
    id_jemaat: number | null;
};

type GoogleProfile = {
    sub: string;
    email: string;
};

export type LoginInput = {
    email: string;
    password: string;
};

export async function loginAdmin(input: LoginInput) {
    const result = await pool.query<AdminRow> (
        `
            SELECT id_user, nama, email, password_hash, role, status, id_jemaat
            FROM users
            WHERE LOWER(email) = LOWER($1) AND role = 'ADMIN'
            LIMIT 1     
        `,
        [input.email.trim()]
    );

    const admin = result.rows[0];

    if (!admin || admin.status !== 'ACTIVE') {
        return null;
    }

    const passwordValid = await bcrypt.compare(
        input.password,
        admin.password_hash
    );

    if (!passwordValid) {
        return null;
    }

    return createSession(admin);
}

function createSession(user: AdminRow) {
    const token = jwt.sign(
        {
            sub: user.id_user,
            email: user.email,
            role: user.role,
            idJemaat: user.id_jemaat
        },
        env.jwtSecret,
        { expiresIn: '8h' }
    );

    return {
        token,
        admin: {
            id: user.id_user,
            nama: user.nama,
            email: user.email,
            role: user.role,
            idJemaat: user.id_jemaat
        }
    };
}

export async function loginJemaatDenganGoogle(profile: GoogleProfile) {
    const existingBySubject = await pool.query<AdminRow>(
        `SELECT id_user, nama, email, password_hash, role, status, id_jemaat
         FROM users
         WHERE google_sub = $1 AND role = 'JEMAAT'
         LIMIT 1`,
        [profile.sub]
    );

    let jemaat = existingBySubject.rows[0];

    if (!jemaat) {
        const eligibleByEmail = await pool.query<AdminRow>(
            `SELECT id_user, nama, email, password_hash, role, status, id_jemaat
             FROM users
             WHERE LOWER(email) = LOWER($1)
               AND role = 'JEMAAT'
               AND google_sub IS NULL
             LIMIT 1`,
            [profile.email]
        );

        jemaat = eligibleByEmail.rows[0];

        if (!jemaat) {
            return null;
        }

        await pool.query(
            'UPDATE users SET google_sub = $2, updated_at = CURRENT_TIMESTAMP WHERE id_user = $1',
            [jemaat.id_user, profile.sub]
        );
    }

    if (jemaat.status !== 'ACTIVE' || jemaat.id_jemaat === null) {
        return null;
    }

    return createSession(jemaat);
}
