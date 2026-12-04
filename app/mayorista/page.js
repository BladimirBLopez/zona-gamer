import { notFound } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { getSql } from '../../lib/db';
import { getWholesaleAccess } from '../../lib/wholesale';
import { waLink, fmt } from '../../lib/utils';
import { config } from '../../data/config';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Lista mayorista | Zona Gamer',
  robots: { index: false, follow: false }
};

const small = (url) =>
  url && url.includes('/upload/') && !url.includes('f_auto')
    ? url.replace('/upload/', '/upload/f_auto,q_auto,w_500/')
    : url || '';

export default async function MayoristaPage() {
  const access = await getWholesaleAccess();
  if (!access) notFound();

  const sql = getSql();
  const products = await sql`
    SELECT p.id, p.name, p.brand, p.category, p.wholesale_price, p.stock,
      (
        SELECT i.image_url FROM product_images i
        WHERE i.product_id = p.id AND COALESCE(i.active, TRUE)
        ORDER BY COALESCE(i.is_primary, FALSE) DESC, i.position ASC
        LIMIT 1
      ) AS image
    FROM products p
    WHERE p.wholesale_price IS NOT NULL AND p.active IS NOT FALSE
    ORDER BY p.sort_order, p.id
  `;

  return (
    <main>
      <Header />
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Zona Gamer
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
          Lista mayorista
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
          Precios por mayor para clientes autorizados. Pide directo por WhatsApp.
        </p>

        {products.length === 0 ? (
          <p className="mt-10 text-gray-400">Por ahora no hay productos en la lista.</p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <div key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/10">
                {p.image ? (
                  <img src={small(p.image)} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" />
                ) : null}
                <div className="flex flex-1 flex-col p-3">
                  <p className="text-xs text-gray-400">{p.brand}</p>
                  <h2 className="mt-1 text-sm font-semibold">{p.name}</h2>
                  <p className="mt-2 text-lg font-bold text-accent">
                    Bs {fmt(Number(p.wholesale_price))}
                  </p>
                  {p.stock <= 0 ? (
                    <p className="mt-1 text-xs text-gray-400">Sin stock</p>
                  ) : null}
                  <a
                    href={waLink(`Hola ${config.name}, soy mayorista (${access.name}). Quiero pedir: ${p.name}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block rounded-xl bg-accent px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    Pedir por WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
