import { optImg } from '../lib/img-url';
import Link from 'next/link';

const choices = [
  ['Sillas gamer', 19],
  ['Mesas Cougar', 40],
  ['Proyectores', 33],
  ['Cámaras', 20],
  ['Sillones gamer', 14],
  ['Mousepads', 37],
  ['Accesorios gamer', 39],
  ['Almacenamiento', 41],
  ['Pasta térmica', 44],
];

export default function HomeCategories({ products }) {
  const cards = choices
    .map(([name, id]) => ({
      name,
      image: products.find((p) => p.id === id)?.image,
      count: products.filter((p) => p.category === name).length,
    }))
    .filter((c) => c.count > 0);
  return (
    <section className="panel mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Encuentra lo que buscas
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Compra por <span className="text-accent">categoría</span>
          </h2>
        </div>
        <Link
          href="/catalogo"
          className="text-sm font-semibold text-accent hover:underline"
        >
          Ver catálogo completo →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.name}
            href={`/catalogo?categoria=${encodeURIComponent(c.name)}`}
            className="glass group overflow-hidden rounded-2xl transition hover:border-accent/60"
          >
            <div className="flex aspect-square items-center justify-center bg-white">
              {c.image ? (
                <img
                  src={optImg(c.image, 320)}
                  alt={`Explorar ${c.name}`}
                  loading="lazy"
                  className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
                />
              ) : null}
            </div>
            <div className="p-2 text-center sm:p-3">
              <h3 className="text-xs font-bold leading-tight sm:text-sm">
                {c.name}
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                {c.count} {c.count === 1 ? 'producto' : 'productos'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
