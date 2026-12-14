import { Router } from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { loginAdmin, loginJemaatDenganGoogle } from './auth.service.js';
import { requireAdmin } from '../../middleware/auth.middleware.js';

export const authRouter = Router();

const googleStateCookieName = 'gkii_google_oauth_state';

function googleConfigured(): boolean {
  return Boolean(env.googleClientId && env.googleClientSecret && env.googleRedirectUri);
}

function readCookie(request: { headers: { cookie?: string } }, name: string): string | null {
  const entry = request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

function sameValue(left: string | null, right: string | undefined): boolean {
  if (!left || !right) return false;
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function clearGoogleState(response: { cookie: Function }): void {
  response.cookie(googleStateCookieName, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 0,
    path: '/api/auth/google'
  });
}

function portalLoginUrl(params: Record<string, string>): string {
  const target = new URL('/portal/login', env.frontendUrl);
  target.hash = new URLSearchParams(params).toString();
  return target.toString();
}

authRouter.post('/login', async (request, response) => {
    const { email, password } = request.body as {
        email?: unknown;
        password?: unknown;
    };

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email.trim() ||
        !password
    ) {
        return response.status(400).json({
            message: 'Email dan password wajib diisi.'
        });
    }

    try {
        const result = await loginAdmin({ email, password});

        if (!result) {
            return response.status(401).json({
                message: 'Email atau password tidak valid.'
            });
        }

        return response.status(200).json(result);
    } catch (error) {
        console.error('Login error:', error);

        return response.status(500).json({
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

authRouter.get('/google', (request, response) => {
  if (!googleConfigured()) {
    return response.redirect(302, portalLoginUrl({ error: 'konfigurasi_google_belum_lengkap' }));
  }

  const state = jwt.sign(
    { purpose: 'GOOGLE_OAUTH', value: randomBytes(32).toString('base64url') },
    env.jwtSecret,
    { expiresIn: '10m' }
  );

  response.cookie(googleStateCookieName, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 10 * 60 * 1000,
    path: '/api/auth/google'
  });

  const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authorizationUrl.search = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account'
  }).toString();

  return response.redirect(302, authorizationUrl.toString());
});

authRouter.get('/google/callback', async (request, response) => {
  const stateFromCookie = readCookie(request, googleStateCookieName);
  const state = typeof request.query.state === 'string' ? request.query.state : undefined;
  const code = typeof request.query.code === 'string' ? request.query.code : undefined;
  const providerError = typeof request.query.error === 'string' ? request.query.error : undefined;
  clearGoogleState(response);

  if (!googleConfigured()) {
    return response.redirect(302, portalLoginUrl({ error: 'konfigurasi_google_belum_lengkap' }));
  }

  if (providerError || !code || !state || !sameValue(stateFromCookie, state)) {
    return response.redirect(302, portalLoginUrl({ error: 'login_google_tidak_dapat_diverifikasi' }));
  }

  try {
    const verifiedState = jwt.verify(state, env.jwtSecret) as { purpose?: unknown };
    if (verifiedState.purpose !== 'GOOGLE_OAUTH') {
      throw new Error('GOOGLE_STATE_INVALID');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: env.googleRedirectUri,
        grant_type: 'authorization_code'
      })
    });

    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error('GOOGLE_TOKEN_EXCHANGE_FAILED');
    }

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileResponse.json() as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
    };

    if (!profileResponse.ok || !profile.sub || !profile.email || profile.email_verified !== true) {
      throw new Error('GOOGLE_PROFILE_INVALID');
    }

    const session = await loginJemaatDenganGoogle({ sub: profile.sub, email: profile.email });
    if (!session) {
      return response.redirect(302, portalLoginUrl({ error: 'email_google_belum_diaktifkan' }));
    }

    return response.redirect(302, portalLoginUrl({
      token: session.token,
      nama: session.admin.nama
    }));
  } catch (error) {
    console.error('Google login error:', error);
    return response.redirect(302, portalLoginUrl({ error: 'login_google_gagal' }));
  }
});

authRouter.get('/me', requireAdmin, (request, response) => {
  if (!request.admin) {
    return response.status(500).json({
      message: 'Data admin tidak tersedia setelah autentikasi.'
    });
  }

  return response.status(200).json({
    admin: request.admin
  });
});
