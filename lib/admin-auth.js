import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual
} from 'node:crypto';
import { promisify } from 'node:util';
import { isIP } from 'node:net';
import { cookies } from 'next/headers';
import { getSql } from './db';

const scrypt = promisify(scryptCallback);

export const ADMIN_COOKIE = 'zg_admin_session';
export const SESSION_SECONDS = 12 * 60 * 60;

const loginKey = (request) => {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim();
  const client = isIP(ip) ? ip : 'unknown';

  return createHash('sha256')
    .update('zona-gamer-admin-login:' + client)
    .digest('hex');
};

const hashToken = (token) =>
  createHash('sha256').update(token).digest('hex');

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  return Boolean(origin && origin === request.nextUrl.origin);
}

export async function consumeLoginAttempt(request) {
  const sql = getSql();
  const key = loginKey(request);

  const rows = await sql`
    INSERT INTO admin_login_attempts AS a
      (key_hash, attempts, window_started_at)
    VALUES (${key}, 1, NOW())
    ON CONFLICT (key_hash) DO UPDATE SET
      attempts = CASE
        WHEN a.window_started_at <= NOW() - INTERVAL '15 minutes'
        THEN 1
        ELSE a.attempts + 1
      END,
      window_started_at = CASE
        WHEN a.window_started_at <= NOW() - INTERVAL '15 minutes'
        THEN NOW()
        ELSE a.window_started_at
      END
    WHERE
      a.window_started_at <= NOW() - INTERVAL '15 minutes'
      OR a.attempts < 8
    RETURNING attempts
  `;

  return rows.length > 0;
}

// La contraseña cambiada desde el panel vive en Neon.
// Si todavía no se cambió nunca, se usa ADMIN_PASSWORD_HASH.
async function storedPasswordHash() {
  const sql = getSql();

  try {
    const rows = await sql`SELECT password_hash FROM admin_credentials WHERE id = 1`;
    if (rows.length) return rows[0].password_hash;
  } catch (error) {
    if (error?.code !== '42P01') throw error; // 42P01: la tabla aún no existe
  }

  return process.env.ADMIN_PASSWORD_HASH || '';
}

// Guarda la nueva contraseña y cierra todas las sesiones.
export async function changePassword(password) {
  const sql = getSql();
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  const value = `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY,
      password_hash TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql.transaction([
    sql`
      INSERT INTO admin_credentials (id, password_hash)
      VALUES (1, ${value})
      ON CONFLICT (id) DO UPDATE
      SET password_hash = EXCLUDED.password_hash, updated_at = NOW()
    `,
    sql`DELETE FROM admin_sessions`
  ]);
}

export async function verifyCredentials(password) {
  const stored = await storedPasswordHash();

  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) {
    throw new Error('Configuracion de administrador invalida');
  }

  const [, salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');

  const actual = await scrypt(
    password,
    Buffer.from(salt, 'hex'),
    expected.length
  );

  const passwordCorrect = timingSafeEqual(expected, actual);

  return passwordCorrect;
}

export async function createAdminSession(request) {
  const key = loginKey(request);
  const token = randomBytes(32).toString('base64url');
  const sql = getSql();

  await sql`
    INSERT INTO admin_sessions
      (token_hash, expires_at)
    VALUES (
      ${hashToken(token)},
      NOW() + INTERVAL '12 hours'
    )
  `;

  await sql`
    DELETE FROM admin_login_attempts
    WHERE key_hash = ${key}
  `;

  return token;
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;

  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return false;
  }

  const sql = getSql();

  const rows = await sql`
    SELECT 1
    FROM admin_sessions
    WHERE token_hash = ${hashToken(token)}
      AND expires_at > NOW()
    LIMIT 1
  `;

  return rows.length === 1;
}

export async function deleteAdminSession(token) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return;
  }

  const sql = getSql();

  await sql`
    DELETE FROM admin_sessions
    WHERE token_hash = ${hashToken(token)}
  `;
}
