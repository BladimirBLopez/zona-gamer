import Link from 'next/link';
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
      className="group glass flex h-full flex-col rounded-3xl p-2.5 transition duration-300 hover:-translate-y-1 hover:border-accent/60 sm:p-4"
    >
      <span className="flex items-center justify-between gap-1">
        <span className="min-w-0 truncate rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-gray-300">{p.category}</span>
        <span className="flex shrink-0 items-center gap-1 text-[9px] font-bold text-gray-400 sm:text-[11px]">
          <span className={`h-2 w-2 rounded-full ${dot}`} /> {stock.label === 'Últimas unidades' ? 'Últimas' : stock.label}
        </span>
      </span>
      <div className="mt-2.5 aspect-square w-full overflow-hidden rounded-2xl bg-white">
        {p.image ? (
          <img src={optImg(p.image, 450)} alt={p.name} loading="lazy" draggable={false} className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-6xl">{p.emoji}</span>
        )}
      </div>
      <span className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{brand}</span>
      <h3 className="mt-0.5 line-clamp-2 text-xs font-extrabold uppercase leading-snug sm:text-sm">{title}</h3>
      <div className="mt-auto pt-3">
        <div className="border-t border-white/10 pt-3">
          {p.oldPrice ? <span className="block text-xs text-gray-500 line-through">Bs {fmt(p.oldPrice)}</span> : null}
          <span className="block font-mono text-base font-bold sm:text-xl">
            {p.price > 0 ? `${p.from ? 'Desde ' : ''}Bs ${fmt(p.price)}` : 'Consultar'}
          </span>
        </div>
        <span className="mt-3 block rounded-xl bg-accent py-2.5 text-center text-xs font-extrabold uppercase tracking-wide text-white">Ver producto</span>
      </div>
    </Link>
  );
}
