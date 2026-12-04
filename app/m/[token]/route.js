import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { getSql } from '../../../lib/db';
import { WH_COOKIE, hashValue, validToken } from '../../../lib/wholesale';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

function notFound() {
  return new NextResponse('No encontrado', { status: 404, headers: HEADERS });
}

async function findLink(token) {
  if (!validToken(token)) return null;
  const sql = getSql();
  const rows = await sql`
    SELECT id, device_hash
    FROM wholesale_links
    WHERE token_hash = ${hashValue(token)} AND active = TRUE
    LIMIT 1
  `;
  return rows[0] || null;
}

function enterPage() {
  const html = `<!doctype html>
<html lang="es"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Zona Gamer | Acceso mayorista</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#060c16;color:#fff;font-family:system-ui,sans-serif;padding:24px;text-align:center}
.box{max-width:360px}
h1{font-size:22px;margin:0 0 8px}
p{color:#9ca3af;font-size:14px;margin:0 0 20px}
button{background:#7c3aed;color:#fff;border:0;border-radius:12px;padding:14px 28px;font-size:16px;font-weight:600;width:100%}
</style></head>
<body><div class="box">
<h1>Lista mayorista</h1>
<p>Toca para entrar. Este acceso queda guardado en este dispositivo.</p>
<form method="POST" action=""><button type="submit">Entrar</button></form>
</div></body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8' }
  });
}

export async function GET(request, { params }) {
  try {
    const { token } = await params;
    const link = await findLink(token);
    if (!link) return notFound();
    if (link.device_hash === null) return enterPage();

    const current = request.cookies.get(WH_COOKIE)?.value;
    if (validToken(current) && hashValue(current) === link.device_hash) {
      const res = NextResponse.redirect(new URL('/mayorista', request.nextUrl.origin), 303);
      res.headers.set('Cache-Control', 'no-store');
      return res;
    }
    return notFound();
  } catch (error) {
    console.error('Error mayorista GET:', error?.message);
    return notFound();
  }
}

export async function POST(request, { params }) {
  try {
    const { token } = await params;
    const link = await findLink(token);
    if (!link) return notFound();

    const sql = getSql();
    const current = request.cookies.get(WH_COOKIE)?.value;
    let deviceToSet = null;

    if (link.device_hash === null) {
      const device = randomBytes(32).toString('base64url');
      const claimed = await sql`
        UPDATE wholesale_links
        SET device_hash = ${hashValue(device)}, last_used_at = NOW()
        WHERE id = ${link.id} AND active = TRUE AND device_hash IS NULL
        RETURNING id
      `;
      if (!claimed.length) return notFound();
      deviceToSet = device;
    } else if (!(validToken(current) && hashValue(current) === link.device_hash)) {
      return notFound();
    } else {
      await sql`UPDATE wholesale_links SET last_used_at = NOW() WHERE id = ${link.id}`;
    }

    const response = NextResponse.redirect(new URL('/mayorista', request.nextUrl.origin), 303);
    response.headers.set('Cache-Control', 'no-store');
    if (deviceToSet) {
      response.cookies.set(WH_COOKIE, deviceToSet, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 365
      });
    }
    return response;
  } catch (error) {
    console.error('Error mayorista POST:', error?.message);
    return notFound();
  }
}
