import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { getSql } from './db';

export const WH_COOKIE = 'zg_wh';

export const hashValue = (value) =>
  createHash('sha256').update('zg-wh:' + value).digest('hex');

export const validToken = (value) =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);

export async function getWholesaleAccess() {
  const store = await cookies();
  const device = store.get(WH_COOKIE)?.value;
  if (!validToken(device)) return null;

  const sql = getSql();
  const rows = await sql`
    SELECT id, name
    FROM wholesale_links
    WHERE device_hash = ${hashValue(device)} AND active = TRUE
    LIMIT 1
  `;
  return rows[0] || null;
}
