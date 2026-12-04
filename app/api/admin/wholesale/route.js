import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { getSql } from '../../../../lib/db';
import { hasAdminSession, sameOrigin } from '../../../../lib/admin-auth';
import { hashValue } from '../../../../lib/wholesale';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (error, status) =>
  NextResponse.json({ ok: false, error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    if (!(await hasAdminSession())) return fail('No autorizado', 401);
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, active, (device_hash IS NOT NULL) AS bound, created_at, last_used_at
      FROM wholesale_links
      ORDER BY id DESC
    `;
    return NextResponse.json({ ok: true, links: rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Error listando links:', e?.message);
    return fail('No se pudo cargar', 500);
  }
}

export async function POST(request) {
  try {
    if (!(await hasAdminSession())) return fail('No autorizado', 401);
    if (!sameOrigin(request)) return fail('Origen no permitido', 403);
    const data = await request.json().catch(() => null);
    const name = typeof data?.name === 'string' ? data.name.trim() : '';
    if (!name || name.length > 80) return fail('Nombre inválido (1 a 80 caracteres)', 400);

    const token = randomBytes(32).toString('base64url');
    const sql = getSql();
    const rows = await sql`
      INSERT INTO wholesale_links (name, token_hash)
      VALUES (${name}, ${hashValue(token)})
      RETURNING id
    `;
    return NextResponse.json(
      { ok: true, id: rows[0].id, link: `${request.nextUrl.origin}/m/${token}` },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (e) {
    console.error('Error creando link:', e?.message);
    return fail('No se pudo crear', 500);
  }
}
