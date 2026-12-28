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
  const needsStockNotice = p.stock <= 3;

  return (
    <Link href={`/producto/${p.slug}`} className="zg-card zg-product-card group glass flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="zg-card-image relative aspect-square w-full">
        {p.image ? (
          <img src={optImg(p.image, 450)} alt={p.name} loading="lazy" draggable={false} className="h-full w-full object-contain p-1 sm:p-2 transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-6xl">{p.emoji}</span>
        )}
        {needsStockNotice ? (
          <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
            <span className={`h-1.5 w-1.5 rounded-full ${p.stock <= 0 ? 'bg-red-500' : 'bg-amber-500'}`} /> {stock.label}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <span className="truncate text-xs text-gray-400">{brand || p.category}</span>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{title}</h3>
        {p.colors ? <p className="mt-1 line-clamp-1 text-xs text-gray-400">{p.colors}</p> : null}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {p.oldPrice ? <span className="block text-xs text-gray-500 line-through">Bs {fmt(p.oldPrice)}</span> : null}
            <span className="block font-display text-lg font-bold sm:text-xl">
              {p.price > 0 ? `${p.from ? 'Desde ' : ''}Bs ${fmt(p.price)}` : 'Consultar'}
            </span>
          </div>
          <span aria-hidden="true" className="zg-card-action">
            <span className="hidden sm:inline">Ver producto</span><ArrowRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
