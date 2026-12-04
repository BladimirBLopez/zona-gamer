import { NextResponse } from 'next/server';
import { getSql } from '../../../../lib/db';
import { hasAdminSession, sameOrigin } from '../../../../lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (error, status) =>
  NextResponse.json({ ok: false, error }, { status, headers: { 'Cache-Control': 'no-store' } });

const validPrice = (wp) =>
  wp === null ||
  (typeof wp === 'number' && Number.isFinite(wp) && wp >= 0 && wp <= 10000000 &&
    Math.abs(wp * 100 - Math.round(wp * 100)) <= 0.000001);

export async function GET() {
  try {
    if (!(await hasAdminSession())) return fail('No autorizado', 401);
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, brand, category, price, wholesale_price, active
      FROM products
      ORDER BY sort_order, id
    `;
    return NextResponse.json({ ok: true, products: rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Error listando precios mayoristas:', e?.message);
    return fail('No se pudo cargar', 500);
  }
}

export async function PATCH(request) {
  try {
    if (!(await hasAdminSession())) return fail('No autorizado', 401);
    if (!sameOrigin(request)) return fail('Origen no permitido', 403);
    const data = await request.json().catch(() => null);
    const sql = getSql();

    if (Array.isArray(data?.items)) {
      const items = data.items;
      if (items.length < 1 || items.length > 300) return fail('Lista inválida', 400);
      const seen = new Set();
      const clean = [];
      for (const it of items) {
        const wp = it?.wholesale_price ?? null;
        if (!it || !Number.isSafeInteger(it.id) || it.id < 1 || seen.has(it.id)) {
          return fail('Datos inválidos', 400);
        }
        if (!validPrice(wp)) return fail('Precio mayorista inválido (máximo 2 decimales)', 400);
        seen.add(it.id);
        clean.push({ id: it.id, wp });
      }
      const rows = await sql`
        UPDATE products p
        SET wholesale_price = v.wp, updated_at = NOW()
        FROM jsonb_to_recordset(${JSON.stringify(clean)}::jsonb) AS v(id integer, wp numeric)
        WHERE p.id = v.id
        RETURNING p.id
      `;
      return NextResponse.json({ ok: true, saved: rows.length }, { headers: { 'Cache-Control': 'no-store' } });
    }

    const id = data?.id;
    const wp = data?.wholesale_price ?? null;
    if (!Number.isSafeInteger(id) || id < 1) return fail('ID inválido', 400);
    if (!validPrice(wp)) return fail('Precio mayorista inválido (máximo 2 decimales)', 400);
    const rows = await sql`
      UPDATE products
      SET wholesale_price = ${wp}::numeric, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;
    if (!rows.length) return fail('Producto no encontrado', 404);
    return NextResponse.json({ ok: true, saved: 1 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Error guardando precio mayorista:', e?.message);
    return fail('No se pudo guardar', 500);
  }
}
