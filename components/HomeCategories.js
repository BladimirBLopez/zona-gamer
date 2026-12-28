import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { optImg } from '../lib/img-url';

const preferred = [
  'Sillas gamer', 'Sillones gamer', 'Mesas Cougar', 'Mousepads',
  'Accesorios gamer', 'Cámaras', 'Proyectores',
];

export default function HomeCategories({ products }) {
  const grouped = new Map();
  for (const product of products) {
    if (!product.category) continue;
    const current = grouped.get(product.category) || [];
    current.push(product);
    grouped.set(product.category, current);
  }

  const categories = [...grouped.entries()]
    .sort(([a, itemsA], [b, itemsB]) => {
      const rankA = preferred.indexOf(a);
      const rankB = preferred.indexOf(b);
      if (rankA !== -1 || rankB !== -1) {
        return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB);
      }
      return itemsB.length - itemsA.length || a.localeCompare(b, 'es');
    })
    .slice(0, 8)
    .map(([name, items]) => ({
      name,
      count: items.length,
      image: items.find((item) => item.image)?.image,
    }));

  if (!categories.length) return null;

  return (
    <section className="zg-categories mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="zg-eyebrow">Encuentra lo que buscas</p>
          <h2 className="mt-2 max-w-2xl font-display text-2xl font-bold sm:text-3xl">
            El setup empieza <span className="text-accent">por aquí</span>
          </h2>
          <p className="mt-2 max-w-xl text-sm text-gray-400 sm:text-base">
            Explora cada categoría y encuentra lo que mejor va con tu espacio.
          </p>
        </div>
        <Link href="/catalogo" className="zg-text-link">
          Ver catálogo completo <ArrowUpRight size={17} />
        </Link>
      </div>

      <div className="zg-category-grid mt-7">
        {categories.map((category, index) => (
          <Link
            key={category.name}
            href={'/catalogo?categoria=' + encodeURIComponent(category.name)}
            className={'zg-category-card group ' + (index === 0 ? 'zg-category-card-featured' : '')}
          >
            <div className="zg-category-image">
              {category.image ? (
                <img
                  src={optImg(category.image, index === 0 ? 700 : 480)}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-[1.04]"
                />
              ) : null}
              <span className="zg-category-count">
                {category.count} {category.count === 1 ? 'producto' : 'productos'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
              <span className="min-w-0">
                <span className="block truncate font-display text-sm font-bold sm:text-base">{category.name}</span>
                <span className="mt-1 block text-xs text-gray-400">Explorar categoría</span>
              </span>
              <span className="zg-category-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
