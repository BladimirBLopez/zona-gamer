import { notFound } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { getSql } from '../../lib/db';
import { getWholesaleAccess } from '../../lib/wholesale';
import { waLink, fmt } from '../../lib/utils';
import { config } from '../../data/config';
import { getSiteSettings } from '../../lib/settings';
import WhatsAppIcon from '../../components/WhatsAppIcon';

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

  const settings = await getSiteSettings();
  const ORDER = [
    'Sillas gamer', 'Sillones gamer', 'Mesas Cougar', 'Mousepads',
    'Accesorios gamer', 'Cámaras', 'Proyectores',
  ];
  const slug = (t) =>
    String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const titleOf = (p) =>
    p.brand && p.name.toLowerCase().startsWith(p.brand.toLowerCase() + ' ')
      ? p.name.slice(p.brand.length + 1)
      : p.name;
  const byCat = new Map();
  for (const p of products) {
    const c = p.category || 'Otros';
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c).push(p);
  }
  const groups = [
    ...ORDER.filter((c) => byCat.has(c)),
    ...[...byCat.keys()].filter((c) => !ORDER.includes(c)),
  ].map((c) => [c, byCat.get(c)]);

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
          <>
            <nav className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2">
              {groups.map(([cat, items]) => (
                <a
                  key={cat}
                  href={`#${slug(cat)}`}
                  className="glass shrink-0 rounded-full px-4 py-2 text-sm font-medium transition hover:border-accent/50"
                >
                  {cat} <span className="text-gray-500">{items.length}</span>
                </a>
              ))}
            </nav>

            {groups.map(([cat, items]) => (
              <section key={cat} id={slug(cat)} className="mt-10 scroll-mt-28">
                <div className="flex items-end justify-between gap-3">
                  <h2 className="font-display text-xl font-bold sm:text-2xl">{cat}</h2>
                  <span className="text-sm text-gray-400">
                    {items.length} {items.length === 1 ? 'producto' : 'productos'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {items.map((p) => (
                    <article key={p.id} className="glass flex h-full flex-col overflow-hidden rounded-2xl">
                      <div className="relative aspect-square w-full overflow-hidden bg-[#f1f1f4] sm:aspect-[4/3]">
                        {p.image ? (
                          <img
                            src={small(p.image)}
                            alt={p.name}
                            loading="lazy"
                            className="h-full w-full scale-[1.1] object-contain"
                          />
                        ) : null}
                        {p.stock <= 0 ? (
                          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Sin stock
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col p-3 sm:p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neon">
                          {p.brand}
                        </span>
                        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
                          {titleOf(p)}
                        </h3>
                        <div className="mt-auto pt-3">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                            Precio mayorista
                          </span>
                          <span className="text-lg font-extrabold sm:text-xl">
                            Bs {fmt(Number(p.wholesale_price))}
                          </span>
                        </div>
                        <a
                          href={waLink(
                            `Hola ${config.name}, soy mayorista (${access.name}). Quiero pedir: ${p.name}`,
                            settings.whatsapp
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                          <WhatsAppIcon size={18} />
                          Pedir por WhatsApp
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
