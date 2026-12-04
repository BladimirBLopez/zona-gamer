import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { getSql } from '../../../lib/db';
import { WH_COOKIE, hashValue, validToken } from '../../../lib/wholesale';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function notFound() {
  return new NextResponse('No encontrado', {
    status: 404,
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
  });
}

export async function GET(request, { params }) {
  try {
    const { token } = await params;
    if (!validToken(token)) return notFound();

    const sql = getSql();
    const rows = await sql`
      SELECT id, device_hash
      FROM wholesale_links
      WHERE token_hash = ${hashValue(token)} AND active = TRUE
      LIMIT 1
    `;
    if (!rows.length) return notFound();

    const link = rows[0];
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

    const response = NextResponse.redirect(
      new URL('/mayorista', request.nextUrl.origin),
      303
    );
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
    console.error('Error mayorista:', error?.message);
    return notFound();
  }
}
