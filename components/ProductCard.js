import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { optImg } from '../lib/img-url';
import { fmt, stockInfo } from '../lib/utils';

export default function ProductCard({ p }) {
  const brand = p.brand || '';
  const title = brand && p.name.toLowerCase().startsWith(brand.toLowerCase() + ' ')
    ? p.name.slice(brand.length + 1)
    : p.name;
  const stock = stockInfo(p.stock);
  const dot = p.stock <= 0 ? 'bg-red-500' : p.stock <= 3 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <Link
      href={`/producto/${p.slug}`}
      className="group glass flex h-full flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-accent/60"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        {p.image ? (
          <img src={optImg(p.image, 600)} alt={p.name} loading="lazy" draggable={false} className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-6xl">{p.emoji}</span>
        )}
        {p.badge ? (
          <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold uppercase text-white">{p.badge}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">{brand}</span>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{title}</h3>
        <span className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400">
          <span className={`h-2 w-2 rounded-full ${dot}`} /> {stock.label}
        </span>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span>
            {p.oldPrice ? <span className="block text-xs text-gray-500 line-through">Bs {fmt(p.oldPrice)}</span> : null}
            <span className="block text-base font-extrabold sm:text-xl">
              {p.price > 0 ? `${p.from ? 'Desde ' : ''}Bs ${fmt(p.price)}` : 'Consultar'}
            </span>
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-white">
            <ArrowRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
