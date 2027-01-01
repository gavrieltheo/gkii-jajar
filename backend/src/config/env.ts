import fs from 'node:fs';
import path from 'node:path';
import nodeProcess from 'node:process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const envCandidates = [
  nodeProcess.env.DOTENV_CONFIG_PATH,
  fileURLToPath(new URL('../../.env', import.meta.url)),
  path.resolve(nodeProcess.cwd(), '.env'),
  path.resolve(nodeProcess.cwd(), '..', 'backend', '.env')
].filter((candidate): candidate is string => Boolean(candidate));

const envPath = envCandidates.find((candidate) => fs.existsSync(candidate));

if (envPath) dotenv.config({ path: envPath });

function required(name: string): string {
  const value = nodeProcess.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function portValue(): number {
  const value = Number(nodeProcess.env.PORT ?? 3001);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error('PORT must be a positive integer.');
  }

  return value;
}

export const env = {
  nodeEnv: nodeProcess.env.NODE_ENV ?? 'development',
  port: portValue(),
  databaseUrl: required('DATABASE_URL'),
  dbSsl: nodeProcess.env.DB_SSL === 'true',
  jwtSecret: required('JWT_SECRET'),
  frontendUrl: nodeProcess.env.FRONTEND_URL ?? 'http://localhost:3000',
  googleClientId: nodeProcess.env.GOOGLE_CLIENT_ID ?? '',
  googleClientSecret: nodeProcess.env.GOOGLE_CLIENT_SECRET ?? '',
  googleRedirectUri: nodeProcess.env.GOOGLE_REDIRECT_URI ?? '',
  supabaseUrl: nodeProcess.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: nodeProcess.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  supabaseStorageBucket: nodeProcess.env.SUPABASE_STORAGE_BUCKET ?? 'surat-jemaat'
};
