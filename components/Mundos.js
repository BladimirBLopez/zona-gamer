import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { optImg } from '../lib/img-url';

const worlds = [
  { cat: 'Sillas gamer', title: 'Siéntate como pro', color: '#ff2d75', big: true },
  { cat: 'Proyectores', title: 'Pantalla gigante', color: '#22d3ee' },
  { cat: 'Cámaras', title: 'Todo vigilado', color: '#a3e635' },
  { cat: 'Mesas Cougar', title: 'Arma tu base', color: '#fb923c' },
  { cat: 'Accesorios gamer', title: 'Completa el setup', color: '#facc15' },
];

export default function Mundos({ products }) {
  const list = worlds
    .map((w) => ({ ...w, p: products.find((p) => p.category === w.cat && p.image) }))
    .filter((w) => w.p);
  if (!list.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-3 pt-10 sm:px-4">
      <h2 className="font-display text-2xl font-bold sm:text-3xl">
        Elige tu <span className="text-accent">mundo</span>
      </h2>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {list.map((w) => (
          <Link
            key={w.cat}
            href={`/catalogo?categoria=${encodeURIComponent(w.cat)}`}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-3 text-white transition hover:-translate-y-1 sm:p-4 ${w.big ? 'col-span-2 lg:row-span-2' : ''}`}
            style={{ borderColor: `${w.color}66`, background: `radial-gradient(circle at 80% 15%, ${w.color}55, transparent 60%), #0b0b10` }}
          >
            <span className="flex items-start justify-between gap-2">
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: w.color }}>{w.cat}</span>
                <span className={`mt-1 block font-display font-bold leading-tight ${w.big ? 'text-2xl sm:text-4xl' : 'text-base sm:text-xl'}`}>{w.title}</span>
              </span>
              <ArrowUpRight size={20} className="shrink-0" style={{ color: w.color }} />
            </span>
            <span className={`mt-3 block overflow-hidden rounded-2xl bg-white ${w.big ? 'aspect-[4/3] lg:aspect-auto lg:flex-1' : 'aspect-square'}`}>
              <img src={optImg(w.p.image, w.big ? 900 : 500)} alt={w.p.name} loading="lazy" className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-110" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
