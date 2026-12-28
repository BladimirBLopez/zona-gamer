import { NextResponse } from 'next/server';
import { getSql } from '../../../../../lib/db';
import {
  hasAdminSession,
  sameOrigin
} from '../../../../../lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function errorResponse(message, status) {
  return NextResponse.json(
    { ok: false, error: message },
    {
      status,
      headers: { 'Cache-Control': 'no-store' }
    }
  );
}

// Mostrar u ocultar un producto en la tienda.
export async function POST(request, { params }) {
  try {
    if (!(await hasAdminSession())) {
      return errorResponse('No autorizado', 401);
    }
    if (!sameOrigin(request)) {
      return errorResponse('Origen no permitido', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
      return errorResponse('ID inválido', 400);
    }

    const contentType = request.headers.get('content-type')
      ?.split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      return errorResponse('Se requiere JSON', 415);
    }

    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 20000) {
      return errorResponse('Datos demasiado grandes', 413);
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return errorResponse('JSON inválido', 400);
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return errorResponse('Datos inválidos', 400);
    }

    const sql = getSql();

    if (data.action !== 'visibility') {
      return errorResponse('Acción no permitida', 400);
    }

    if (
      Object.keys(data).some(
        (key) => !['action', 'active'].includes(key)
      ) ||
      typeof data.active !== 'boolean'
    ) {
      return errorResponse('Visibilidad inválida', 400);
    }

    const rows = await sql`
      UPDATE products
      SET active = ${data.active}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, active
    `;

    if (!rows.length) {
      return errorResponse('Producto no encontrado', 404);
    }

    return NextResponse.json(
      { ok: true, product: rows[0] },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error(
      'Error gestionando producto:',
      error?.code || error?.name
    );
    return errorResponse('No se pudo guardar el producto', 500);
  }
}

// Borrado definitivo: producto y sus filas de fotos, todo o nada.
export async function DELETE(request, { params }) {
  try {
    if (!(await hasAdminSession())) {
      return errorResponse('No autorizado', 401);
    }
    if (!sameOrigin(request)) {
      return errorResponse('Origen no permitido', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
      return errorResponse('ID inválido', 400);
    }

    const sql = getSql();
    const [, deleted] = await sql.transaction([
      sql`DELETE FROM product_images WHERE product_id = ${id}`,
      sql`DELETE FROM products WHERE id = ${id} RETURNING id`
    ]);

    if (!deleted.length) {
      return errorResponse('Producto no encontrado', 404);
    }

    return NextResponse.json(
      { ok: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Error eliminando producto:', error?.code || error?.name);
    return errorResponse('No se pudo eliminar el producto', 500);
  }
}
