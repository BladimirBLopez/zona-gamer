import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  SESSION_SECONDS,
  sameOrigin,
  hasAdminSession,
  consumeLoginAttempt,
  verifyCredentials,
  changePassword,
  createAdminSession
} from '../../../../lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const respond = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

const fail = (error, status) => respond({ ok: false, error }, status);

export async function POST(request) {
  try {
    if (!sameOrigin(request)) return fail('Origen no permitido', 403);
    if (!(await hasAdminSession())) return fail('No autorizado', 401);

    const { current, next } = (await request.json().catch(() => null)) || {};

    if (typeof current !== 'string' || typeof next !== 'string' || current.length > 256) {
      return fail('Datos inválidos', 400);
    }
    if (next.length < 10 || next.length > 128 || next === current) {
      return fail('La nueva contraseña debe tener de 10 a 128 caracteres y ser distinta.', 400);
    }
    if (!(await consumeLoginAttempt(request))) {
      return fail('Demasiados intentos. Intenta en 15 minutos.', 429);
    }
    // 400 y no 401: la sesión sigue siendo válida.
    if (!(await verifyCredentials(current))) {
      return fail('La contraseña actual no es correcta.', 400);
    }

    await changePassword(next);
    const token = await createAdminSession(request);
    const response = respond({ ok: true });

    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_SECONDS
    });

    return response;
  } catch (error) {
    console.error('Error cambiando contraseña:', error?.code || error?.name);
    return fail('No se pudo cambiar la contraseña.', 500);
  }
}
