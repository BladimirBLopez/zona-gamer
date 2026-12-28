import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const options = [
  { id: 'low', label: 'Hasta Bs 2.500', min: 1, max: 2500 },
  { id: 'mid', label: 'Bs 2.501 a 3.500', min: 2501, max: 3500 },
  { id: 'high', label: 'Más de Bs 3.500', min: 3501, max: Infinity },
];

export default function Presupuesto({ products }) {
  const list = options
    .map((o) => ({ ...o, count: products.filter((p) => p.price >= o.min && p.price <= o.max).length }))
    .filter((o) => o.count > 0);
  if (!list.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-4">
      <div className="rounded-3xl border border-accent/30 bg-card p-5 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Busca por presupuesto</p>
        <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">¿Cuánto quieres invertir?</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {list.map((o) => (
            <Link key={o.id} href={`/catalogo?precio=${o.id}`} className="glass flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:-translate-y-1 hover:border-accent/60">
              <span>
                <span className="block font-display text-lg font-bold">{o.label}</span>
                <span className="text-xs text-gray-400">{o.count} {o.count === 1 ? 'producto' : 'productos'}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-accent" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
