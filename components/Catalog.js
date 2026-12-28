'use client';
import { useSettings } from './SettingsProvider';
import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import { config } from '../data/config';
import { waLink } from '../lib/utils';
import ProductCard from './ProductCard';
import Filters from './Filters';

const sorts = [
  { id: 'default', label: 'Destacados' },
  { id: 'asc', label: 'Menor precio' },
  { id: 'desc', label: 'Mayor precio' },
];

const ranges = [
  { id: 'all', label: 'Todos los precios', min: 0, max: Infinity },
  { id: 'low', label: 'Hasta Bs 2.500', min: 1, max: 2500 },
  { id: 'mid', label: 'Bs 2.500 – 3.500', min: 2501, max: 3500 },
  { id: 'high', label: 'Más de Bs 3.500', min: 3501, max: Infinity },
];

const categoryOrder = [
  'Sillas gamer',
  'Sillones gamer',
  'Mesas Cougar',
  'Mousepads',
  'Accesorios gamer',
  'Cámaras',
  'Proyectores',
];

const normalizeSearch = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .trim();

export default function Catalog({
  products,
  initialCategory = 'Todos',
  initialQuery = '',
  initialRange = 'all',
}) {
  const site = useSettings();
  const tabs = useMemo(() => {
    const available = [
      ...new Set(products.map((p) => p.category).filter(Boolean))
    ];

    return [
      'Todos',
      ...categoryOrder.filter((c) => available.includes(c)),
      ...available.filter((c) => !categoryOrder.includes(c)),
    ];
  }, [products]);

  const brands = useMemo(() => {
    const grouped = new Map();
    for (const product of products) {
      const label = String(product.brand ?? '').replace(/\s+/g, ' ').trim();
      const key = normalizeSearch(label);
      if (key && !grouped.has(key)) grouped.set(key, { key, label });
    }
    return [...grouped.values()].sort((a, b) => a.label.localeCompare(b.label, 'es'));
  }, [products]);
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCategory);
  const [visibleCount, setVisibleCount] = useState(12);
  const [sort, setSort] = useState('default');
  const [range, setRange] = useState(initialRange);
  const [brand, setBrand] = useState('');

  const list = useMemo(() => {
    const term = normalizeSearch(q);
    const r0 = ranges.find((x) => x.id === range) || ranges[0];
    const inRange = (price) => price >= r0.min && price <= r0.max;
    let r = products.filter(
      (p) =>
        (cat === 'Todos' || p.category === cat) &&
        (!brand || normalizeSearch(p.brand) === brand) &&
        (!term || normalizeSearch([
          p.name,
          p.brand,
          p.category,
          p.colors,
          p.description,
          ...(Array.isArray(p.features) ? p.features : []),
        ].filter(Boolean).join(' ')).includes(term)) &&
        inRange(p.price)
    );
    if (sort === 'asc') r = [...r].sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
    else if (sort === 'desc') r = [...r].sort((a, b) => b.price - a.price);
    return r;
  }, [products, q, cat, brand, sort, range]);

  const shown = list.slice(0, visibleCount);
  const countOf = (c) => (c === 'Todos' ? products.length : products.filter((p) => p.category === c).length);

  const reset = () => {
    setQ('');
    setCat('Todos');
    setRange('all');
    setBrand('');
    setVisibleCount(12);
  };

  return (
    <section id="catalogo" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-6">
      <div className="glass rounded-2xl border border-white/10 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="glass flex flex-1 items-center gap-2 rounded-xl px-3">
            <Search size={18} className="shrink-0 text-gray-400" />
            <input
              value={q}
              aria-label="Buscar productos por nombre, marca, categoría o características"
              onChange={(e) => { setQ(e.target.value); setVisibleCount(12); }}
              placeholder="Buscar producto o marca"
              className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-gray-500"
            />
          </div>
          <label className="hidden shrink-0 items-center gap-2 text-xs text-gray-400 sm:flex">
            Ordenar
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setVisibleCount(12); }}
              aria-label="Ordenar productos"
              className="glass min-w-40 rounded-xl px-3 py-3 text-sm text-gray-200 outline-none"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#0d1626]">
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
          <label className="min-w-0 text-[11px] font-medium text-gray-400">
            Categoría
            <select
              value={cat}
              onChange={(e) => { setCat(e.target.value); setVisibleCount(12); }}
              aria-label="Filtrar por categoría"
              className="glass mt-1 block w-full min-w-0 rounded-xl px-2.5 py-3 text-xs text-gray-100 outline-none"
            >
              {tabs.map((c) => (
                <option key={c} value={c} className="bg-[#0d1626]">
                  {c === 'Todos' ? 'Todas las categorías' : c}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0 text-[11px] font-medium text-gray-400">
            Ordenar
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setVisibleCount(12); }}
              aria-label="Ordenar productos"
              className="glass mt-1 block w-full min-w-0 rounded-xl px-2.5 py-3 text-sm text-gray-100 outline-none"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#0d1626]">
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 hidden border-t border-white/10 pt-3 sm:block">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Categorías</p>
          <div className="flex flex-wrap gap-2">
            {tabs.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCat(c); setVisibleCount(12); }}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${
                  cat === c
                    ? 'border-accent bg-accent text-white'
                    : 'border-white/10 bg-card text-gray-300 hover:border-accent/60'
                }`}
              >
                {c === 'Todos' ? 'Todas' : c} <span className="ml-1 text-xs opacity-60">{countOf(c)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <Filters
            ranges={ranges}
            range={range}
            setRange={(value) => { setRange(value); setVisibleCount(12); }}
            brands={brands}
            brand={brand}
            brandLabel={brands.find((item) => item.key === brand)?.label || ''}
            setBrand={(value) => { setBrand(value); setVisibleCount(12); }}
          />
          <p className="text-xs text-gray-400" aria-live="polite">
            {list.length} {list.length === 1 ? 'producto' : 'productos'}
          </p>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="glass mx-auto mt-10 max-w-md rounded-2xl p-8 text-center">
          <SearchX size={36} className="mx-auto text-gray-500" />
          <p className="mt-3 font-semibold">No encontramos ese producto</p>
          <p className="mt-1 text-sm text-gray-400">Prueba con otra búsqueda o pregúntanos directo.</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={reset} className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:border-accent/60">
              Limpiar filtros
            </button>
            <a
              href={waLink(`Hola ${config.name} 👋 Estoy buscando: ${q || 'un producto'}`, site.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-black hover:bg-emerald-400"
            >
              Preguntar por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
      {list.length > visibleCount ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-sm text-gray-400">
            Mostrando {shown.length} de {list.length} productos
          </p>
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + 12)}
            className="rounded-xl border border-accent px-8 py-3 font-semibold text-accent transition hover:bg-accent hover:text-white"
          >
            Cargar más productos
          </button>
        </div>
      ) : null}
    </section>
  );
}
