'use client';
import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

const chip = (on) =>
  `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs transition ${
    on ? 'border-accent bg-accent text-white' : 'border-white/10 text-gray-300 hover:border-accent/60'
  }`;

const selectClass = 'glass mt-1 block w-full min-w-0 rounded-xl px-3 py-2.5 text-sm text-gray-100 outline-none';

export default function Filters({
  categories,
  category,
  setCategory,
  sorts,
  sort,
  setSort,
  ranges,
  range,
  setRange,
  brands,
  brand,
  brandLabel,
  setBrand,
  resultCount,
}) {
  const [open, setOpen] = useState(false);
  const selectedCategory = categories.find((item) => item.value === category);
  const selectedSort = sorts.find((item) => item.id === sort);
  const selectedRange = ranges.find((item) => item.id === range);
  const activeItems = [
    category !== 'Todos' ? selectedCategory?.label : null,
    sort !== 'default' ? selectedSort?.label : null,
    brand ? brandLabel : null,
    range !== 'all' ? selectedRange?.label : null,
  ].filter(Boolean);

  const clear = () => {
    setCategory('Todos');
    setSort('default');
    setRange('all');
    setBrand('');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="catalog-filter-options"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:border-accent/50 ${
            activeItems.length ? 'border-accent/60' : 'border-white/10'
          }`}
        >
          <SlidersHorizontal size={16} /> Filtros y orden
        </button>
        {activeItems.map((label) => (
          <span key={label} className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs text-gray-200">
            {label}
          </span>
        ))}
        {activeItems.length ? (
          <button type="button" onClick={clear} className="flex items-center gap-1 text-xs text-gray-400 transition hover:text-accent">
            <X size={14} /> Limpiar
          </button>
        ) : null}
        <span className="ml-auto text-xs text-gray-400" aria-live="polite">
          {resultCount} {resultCount === 1 ? 'producto' : 'productos'}
        </span>
      </div>

      {open ? (
        <div id="catalog-filter-options" className="mt-3 grid gap-4 border-t border-white/10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="min-w-0 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Categoría
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filtrar por categoría" className={selectClass}>
              {categories.map((item) => (
                <option key={item.value} value={item.value} className="bg-[#0d1626]">
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="min-w-0 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Ordenar
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar productos" className={selectClass}>
              {sorts.map((item) => (
                <option key={item.id} value={item.id} className="bg-[#0d1626]">
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Marca</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {brands.map(({ key, label }) => (
                <button key={key} type="button" onClick={() => setBrand(brand === key ? '' : key)} className={chip(brand === key)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Rango de precio</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ranges.map((item) => (
                <button key={item.id} type="button" onClick={() => setRange(item.id)} className={chip(range === item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
