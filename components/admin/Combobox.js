'use client';

import { useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';

const plain = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Selector con búsqueda. Con allowCreate acepta un valor nuevo.
export default function Combobox({ id, value, options, onChange, allowCreate, placeholder, disabled, className }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const q = plain(query);
  const rows = options.filter((o) => plain(o).includes(q)).map((o) => ({ value: o, label: o }));
  if (allowCreate && q && !options.some((o) => plain(o) === q)) {
    rows.push({ value: query.trim(), label: `Crear «${query.trim()}»`, create: true });
  }

  const openList = () => { setOpen(true); setQuery(''); setActive(0); };
  const pick = (row) => { onChange(row.value); setOpen(false); };

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openList();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + rows.length) % (rows.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && rows[active]) pick(rows[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div>
      <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open && rows[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        disabled={disabled}
        className={`${className} pr-9`}
        placeholder={open && value ? value : placeholder}
        value={open ? query : value}
        onFocus={openList}
        onClick={() => !open && openList()}
        onBlur={() => setOpen(false)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
        onKeyDown={onKeyDown}
      />
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" ref={(el) => el?.scrollIntoView({ block: 'nearest' })} className="mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10 bg-card p-1 shadow-xl">
          {rows.length === 0 && <li className="px-3 py-2 text-sm text-gray-400">Sin resultados</li>}
          {rows.map((row, i) => (
            <li
              key={row.label}
              id={`${id}-${i}`}
              role="option"
              aria-selected={row.value === value}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(row)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm ${i === active ? 'bg-white/10' : ''} ${row.create ? 'font-semibold text-neon' : ''}`}
            >
              <span className="truncate">{row.label}</span>
              {row.create ? <Plus size={14} /> : row.value === value && <Check size={14} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
