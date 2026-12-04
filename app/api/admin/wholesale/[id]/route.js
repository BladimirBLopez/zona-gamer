import { NextResponse } from 'next/server';
import { getSql } from '../../../../../lib/db';
import { hasAdminSession, sameOrigin } from '../../../../../lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (error, status) =>
  NextResponse.json({ ok: false, error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function PATCH(request, { params }) {
  try {
    if (!(await hasAdminSession())) return fail('No autorizado', 401);
    if (!sameOrigin(request)) return fail('Origen no permitido', 403);
    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) return fail('ID inválido', 400);

    const data = await request.json().catch(() => null);
    const sql = getSql();
    let rows;

    if (data?.action === 'active' && typeof data.active === 'boolean') {
      rows = await sql`UPDATE wholesale_links SET active = ${data.active} WHERE id = ${id} RETURNING id`;
    } else if (data?.action === 'reset') {
      rows = await sql`UPDATE wholesale_links SET device_hash = NULL WHERE id = ${id} RETURNING id`;
    } else {
      return fail('Acción no permitida', 400);
    }

    if (!rows.length) return fail('No encontrado', 404);
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Error actualizando link:', e?.message);
    return fail('No se pudo actualizar', 500);
  }
}
