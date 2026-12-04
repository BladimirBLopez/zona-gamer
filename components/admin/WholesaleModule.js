'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

async function call(url, method, body) {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(json.error || 'Error');
  return json;
}

const PRICE_RE = /^\d+(\.\d{1,2})?$/;
const cur = (p) => (p.wholesale_price == null ? '' : String(Number(p.wholesale_price)));

export default function WholesaleModule() {
  const [links, setLinks] = useState([]);
  const [products, setProducts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [q, setQ] = useState('');
  const [missing, setMissing] = useState(false);
  const [pct, setPct] = useState('15');
  const [openCats, setOpenCats] = useState({});
  const [name, setName] = useState('');
  const [newLink, setNewLink] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [savingCat, setSavingCat] = useState(null);

  const loadLinks = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/wholesale', { credentials: 'same-origin' });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'Error');
      setLinks(j.links);
    } catch (e) { setMsg(e.message); }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/wholesale-prices', { credentials: 'same-origin' });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'Error');
      setProducts(j.products);
    } catch (e) { setMsg(e.message); }
  }, []);

  useEffect(() => { loadLinks(); loadProducts(); }, [loadLinks, loadProducts]);

  const create = async () => {
    setBusy(true); setMsg(''); setNewLink('');
    try {
      const j = await call('/api/admin/wholesale', 'POST', { name });
      setNewLink(j.link); setName('');
      await loadLinks();
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  const act = async (id, body) => {
    setMsg('');
    try { await call(`/api/admin/wholesale/${id}`, 'PATCH', body); await loadLinks(); }
    catch (e) { setMsg(e.message); }
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); setMsg('Link copiado'); }
    catch { setMsg('No se pudo copiar, mantén presionado el link'); }
  };

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const map = new Map();
    for (const p of products) {
      if (missing && p.wholesale_price != null) continue;
      if (t && !(p.name + ' ' + (p.brand || '')).toLowerCase().includes(t)) continue;
      const c = p.category || 'Sin categoría';
      if (!map.has(c)) map.set(c, []);
      map.get(c).push(p);
    }
    return [...map.entries()].map(([cat, items]) => ({ cat, items }));
  }, [products, q, missing]);

  const total = products.length;
  const withPrice = products.filter((p) => p.wholesale_price != null).length;
  const counts = useMemo(() => {
    const m = {};
    for (const p of products) {
      const c = p.category || 'Sin categoría';
      m[c] = m[c] || { all: 0, set: 0 };
      m[c].all += 1;
      if (p.wholesale_price != null) m[c].set += 1;
    }
    return m;
  }, [products]);

  const dirtyOf = (items) => items.filter((p) => p.id in drafts && drafts[p.id] !== cur(p));

  const applyDiscount = (items) => {
    const n = Number(String(pct).replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0 || n >= 100) { setMsg('Descuento inválido: usa un número entre 1 y 99'); return; }
    const next = { ...drafts };
    let count = 0;
    for (const p of items) {
      if (p.wholesale_price == null && !(p.id in drafts) && Number(p.price) > 0) {
        next[p.id] = (Math.round(Number(p.price) * (1 - n / 100) * 100) / 100).toFixed(2).replace(/\.00$/, '');
        count += 1;
      }
    }
    setDrafts(next);
    setMsg(count ? `Se rellenaron ${count} precios con ${n}% menos. Revisa y toca Guardar cambios.` : 'No había productos vacíos en esta categoría.');
  };

  const saveCat = async (cat, items) => {
    const dirty = dirtyOf(items);
    for (const p of dirty) {
      const raw = String(drafts[p.id]).trim().replace(',', '.');
      if (raw && !PRICE_RE.test(raw)) { setMsg('Precio inválido en ' + p.name + ' (máximo 2 decimales)'); return; }
    }
    setSavingCat(cat); setMsg('');
    let saved = 0;
    try {
      for (const p of dirty) {
        const raw = String(drafts[p.id]).trim().replace(',', '.');
        await call('/api/admin/wholesale-prices', 'PATCH', { id: p.id, wholesale_price: raw ? Number(raw) : null });
        saved += 1;
        setDrafts((d) => { const n = { ...d }; delete n[p.id]; return n; });
      }
      await loadProducts();
      setMsg(`Guardados ${saved} precios en ${cat}`);
    } catch (e) {
      await loadProducts();
      setMsg(`Se guardaron ${saved} de ${dirty.length}. Error: ${e.message}`);
    }
    setSavingCat(null);
  };

  const btn = 'rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold disabled:opacity-40';
  const field = 'rounded-xl border border-white/15 bg-transparent px-3 py-2 text-sm';
  const searching = q.trim() !== '' || missing;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <a href="/admin" className="text-sm text-gray-400">← Volver al admin</a>
      <h1 className="mt-3 text-2xl font-bold">Mayoristas</h1>
      <p className="mt-1 text-sm text-gray-400">
        Aquí decides qué productos y a qué precio se ven en la lista privada, y a quién le das acceso.
      </p>

      <ol className="mt-4 space-y-1 rounded-xl border border-white/10 p-3 text-sm text-gray-300">
        <li>1. Ponle precio mayorista a los productos (por categoría).</li>
        <li>2. Crea un link para cada persona.</li>
        <li>3. Compártelo por WhatsApp. Solo ven la lista quienes tengan su link.</li>
      </ol>

      {msg ? <p className="mt-3 text-sm text-amber-300">{msg}</p> : null}

      <h2 className="mt-8 text-lg font-bold">Precios por mayor</h2>
      <div className="mt-2">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-accent" style={{ width: total ? (withPrice / total) * 100 + '%' : '0%' }} />
        </div>
        <p className="mt-1 text-xs text-gray-400">
          {withPrice} de {total} productos con precio mayorista. Solo esos aparecen en la lista. Vacío = no aparece.
        </p>
      </div>

      <div className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" className={field + ' flex-1'} />
        <button type="button" onClick={() => setMissing(!missing)} className={btn + (missing ? ' bg-white/10' : '')}>
          Sin precio
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
        <span>Descuento sugerido sobre precio público:</span>
        <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" className={field + ' w-16 py-1'} />
        <span>%</span>
      </div>

      <div className="mt-4 space-y-3">
        {groups.length === 0 ? <p className="text-sm text-gray-400">No hay productos.</p> : null}
        {groups.map(({ cat, items }) => {
          const open = searching || openCats[cat];
          const c = counts[cat] || { all: items.length, set: 0 };
          const dirty = dirtyOf(items);
          return (
            <section key={cat} className="rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setOpenCats((o) => ({ ...o, [cat]: !o[cat] }))}
                className="flex w-full items-center justify-between gap-2 p-3 text-left"
              >
                <span className="font-semibold">{cat}</span>
                <span className={'text-xs ' + (c.set === c.all ? 'text-emerald-300' : 'text-gray-400')}>
                  {c.set} de {c.all} con precio {open ? '▲' : '▼'}
                </span>
              </button>
              {open ? (
                <div className="border-t border-white/10 p-3">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btn} onClick={() => applyDiscount(items)}>
                      Aplicar {pct || '?'}% a vacíos
                    </button>
                    <button
                      type="button"
                      className={btn + ' bg-accent text-white'}
                      disabled={dirty.length === 0 || savingCat === cat}
                      onClick={() => saveCat(cat, items)}
                    >
                      {savingCat === cat ? 'Guardando...' : `Guardar cambios (${dirty.length})`}
                    </button>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {items.map((p) => {
                      const value = drafts[p.id] ?? cur(p);
                      const isDirty = p.id in drafts && drafts[p.id] !== cur(p);
                      return (
                        <li key={p.id} className={'rounded-lg border p-2 ' + (isDirty ? 'border-amber-400/50' : 'border-white/10')}>
                          <p className="text-sm font-semibold">{p.name}</p>
                          <p className="text-xs text-gray-400">
                            {p.brand} · Público: Bs {Number(p.price)}{p.active === false ? ' · Oculto en la tienda' : ''}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-gray-400">Mayorista Bs</span>
                            <input
                              value={value}
                              onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                              inputMode="decimal"
                              placeholder="vacío"
                              className={field + ' w-28 py-1.5'}
                            />
                            {isDirty ? <span className="text-xs text-amber-300">sin guardar</span> : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <h2 className="mt-10 text-lg font-bold">Links mayoristas</h2>
      <p className="mt-1 text-sm text-gray-400">
        Cada link es para una persona y se amarra a su primer dispositivo.
      </p>

      <div className="mt-4 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Celín)" maxLength={80} className={field + ' flex-1'} />
        <button onClick={create} disabled={busy || !name.trim()} className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          Crear
        </button>
      </div>

      {newLink ? (
        <div className="mt-4 rounded-xl border border-emerald-500/40 p-3">
          <p className="text-xs font-semibold text-emerald-300">Link nuevo. Cópialo ahora: no se vuelve a mostrar.</p>
          <p className="mt-2 break-all text-sm">{newLink}</p>
          <button onClick={() => copy(newLink)} className={btn + ' mt-2'}>Copiar link</button>
        </div>
      ) : null}

      <ul className="mt-4 space-y-3">
        {links.length === 0 ? <li className="text-sm text-gray-400">Aún no hay links.</li> : null}
        {links.map((l) => (
          <li key={l.id} className="rounded-xl border border-white/10 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{l.name}</p>
              <span className={'text-xs ' + (l.active ? 'text-emerald-300' : 'text-red-300')}>
                {l.active ? 'Activo' : 'Desactivado'}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              {l.bound ? 'Dispositivo amarrado' : 'Sin usar todavía'}
              {l.last_used_at ? ' · último uso: ' + new Date(l.last_used_at).toLocaleString('es-BO') : ''}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={btn} onClick={() => act(l.id, { action: 'active', active: !l.active })}>
                {l.active ? 'Desactivar' : 'Activar'}
              </button>
              <button
                className={btn}
                disabled={!l.bound}
                onClick={() => { if (window.confirm('¿Liberar el dispositivo de ' + l.name + '?')) act(l.id, { action: 'reset' }); }}
              >
                Resetear dispositivo
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
