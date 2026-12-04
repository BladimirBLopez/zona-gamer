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

const PALETTE = [
  'border-l-rose-500',
  'border-l-sky-500',
  'border-l-amber-500',
  'border-l-emerald-500',
  'border-l-violet-500',
  'border-l-orange-500'
];

const BTN = 'rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-40';
const BTN_LIGHT = BTN + ' border border-slate-300 bg-white text-slate-700 active:bg-slate-100';
const BTN_ROSE = BTN + ' bg-rose-600 text-white active:bg-rose-700';
const BTN_SKY = BTN + ' bg-sky-600 text-white active:bg-sky-700';
const FIELD = 'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-rose-500';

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
    catch { setMsg('No se pudo copiar. Mantén presionado el link y cópialo a mano.'); }
  };

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const map = new Map();
    for (const p of products) {
      if (missing && p.wholesale_price != null && !(p.id in drafts)) continue;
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
    const payload = [];
    for (const p of dirty) {
      const raw = String(drafts[p.id]).trim().replace(',', '.');
      if (raw && !PRICE_RE.test(raw)) { setMsg('Precio inválido en ' + p.name + ' (máximo 2 decimales)'); return; }
      if (raw && Number(p.price) > 0 && Number(raw) > Number(p.price)) { setMsg('El mayorista de ' + p.name + ' es mayor que el precio público (Bs ' + Number(p.price) + '). Corrígelo.'); return; }
      payload.push({ id: p.id, wholesale_price: raw ? Number(raw) : null });
    }
    if (payload.length === 0) return;
    setSavingCat(cat); setMsg('');
    try {
      const j = await call('/api/admin/wholesale-prices', 'PATCH', { items: payload });
      setDrafts((d) => { const n = { ...d }; for (const it of payload) delete n[it.id]; return n; });
      await loadProducts();
      setMsg('Guardados ' + j.saved + ' precios en ' + cat);
    } catch (e) {
      setMsg('No se guardó nada. Error: ' + e.message);
    }
    setSavingCat(null);
  };

  const searching = q.trim() !== '' || missing;
  const pctDone = total ? Math.round((withPrice / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-gradient-to-r from-rose-600 to-orange-500 px-4 pb-8 pt-6 text-white">
        <div className="mx-auto max-w-2xl">
          <a href="/admin" className="text-sm font-medium text-white/90">← Volver al admin</a>
          <h1 className="mt-3 text-2xl font-bold">Mayoristas</h1>
          <p className="mt-1 text-sm text-white/90">
            Decide qué productos y a qué precio se ven en la lista privada, y a quién le das acceso.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-4 max-w-2xl space-y-5 px-4 pb-16">
        <ol className="grid gap-2 rounded-2xl bg-white p-3 text-sm shadow-sm sm:grid-cols-3">
          <li className="rounded-xl bg-rose-50 p-3 text-rose-800"><b>1.</b> Ponle precio mayorista a los productos.</li>
          <li className="rounded-xl bg-sky-50 p-3 text-sky-800"><b>2.</b> Crea un link para cada persona.</li>
          <li className="rounded-xl bg-emerald-50 p-3 text-emerald-800"><b>3.</b> Compártelo por WhatsApp.</li>
        </ol>

        {msg ? (
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">{msg}</p>
        ) : null}

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Precios por mayor</h2>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: pctDone + '%' }} />
          </div>
          <p className="mt-2 text-xs text-slate-600">
            <b className="text-emerald-700">{withPrice}</b> de {total} productos con precio mayorista ({pctDone}%). Solo esos aparecen en la lista. Vacío = no aparece.
          </p>

          <div className="mt-3 flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" className={FIELD + ' flex-1'} />
            <button type="button" onClick={() => setMissing(!missing)} className={missing ? BTN_ROSE : BTN_LIGHT}>
              Sin precio
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-600">
            <span>Descuento sugerido sobre el precio público:</span>
            <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" className={FIELD + ' w-16 py-1'} />
            <span>%</span>
          </div>

          <div className="mt-4 space-y-3">
            {groups.length === 0 ? <p className="text-sm text-slate-500">No hay productos.</p> : null}
            {groups.map(({ cat, items }, idx) => {
              const open = searching || openCats[cat];
              const c = counts[cat] || { all: items.length, set: 0 };
              const dirty = dirtyOf(items);
              const full = c.set === c.all;
              return (
                <section key={cat} className={'overflow-hidden rounded-xl border border-slate-200 border-l-4 bg-slate-50 ' + PALETTE[idx % PALETTE.length]}>
                  <button
                    type="button"
                    onClick={() => setOpenCats((o) => ({ ...o, [cat]: !o[cat] }))}
                    className="flex w-full items-center justify-between gap-2 p-3 text-left"
                  >
                    <span className="font-semibold text-slate-900">{cat}</span>
                    <span className={'rounded-full px-2 py-0.5 text-xs font-semibold ' + (full ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700')}>
                      {c.set} de {c.all} {open ? '▲' : '▼'}
                    </span>
                  </button>
                  {open ? (
                    <div className="border-t border-slate-200 bg-white p-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={BTN_LIGHT} onClick={() => applyDiscount(items)}>
                          Aplicar {pct || '?'}% a vacíos
                        </button>
                        <button
                          type="button"
                          className={BTN_ROSE}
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
                          const has = p.wholesale_price != null;
                          return (
                            <li key={p.id} className={'rounded-lg border p-2 ' + (isDirty ? 'border-amber-400 bg-amber-50' : has ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-white')}>
                              <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                              <p className="text-xs text-slate-500">
                                {p.brand} · Público: Bs {Number(p.price)}{p.active === false ? ' · Oculto en la tienda' : ''}
                              </p>
                              <div className="mt-2 flex items-center gap-2">
                                <span className="text-xs font-medium text-slate-600">Mayorista Bs</span>
                                <input
                                  value={value}
                                  onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                                  inputMode="decimal"
                                  placeholder="vacío"
                                  className={FIELD + ' w-28 py-1.5'}
                                />
                                {isDirty ? <span className="text-xs font-semibold text-amber-700">sin guardar</span> : null}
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
        </section>

        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Links mayoristas</h2>
          <p className="mt-1 text-xs text-slate-600">
            Cada link es para una persona y se amarra a su primer dispositivo.
          </p>

          <div className="mt-3 flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Celín)" maxLength={80} className={FIELD + ' flex-1'} />
            <button onClick={create} disabled={busy || !name.trim()} className={BTN_ROSE + ' px-4'}>
              Crear
            </button>
          </div>

          {newLink ? (
            <div className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
              <p className="text-xs font-semibold text-emerald-800">Link nuevo creado</p>
              <p className="mt-2 break-all text-sm text-slate-800">{newLink}</p>
              <button onClick={() => copy(newLink)} className={BTN_SKY + ' mt-2'}>Copiar link</button>
            </div>
          ) : null}

          <ul className="mt-4 space-y-3">
            {links.length === 0 ? <li className="text-sm text-slate-500">Aún no hay links.</li> : null}
            {links.map((l) => (
              <li key={l.id} className={'rounded-xl border border-l-4 p-3 ' + (l.active ? 'border-slate-200 border-l-emerald-500 bg-slate-50' : 'border-slate-200 border-l-red-400 bg-red-50/40')}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">{l.name}</p>
                  <span className={'rounded-full px-2 py-0.5 text-xs font-semibold ' + (l.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800')}>
                    {l.active ? 'Activo' : 'Desactivado'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  <span className={'font-semibold ' + (l.bound ? 'text-sky-700' : 'text-slate-500')}>
                    {l.bound ? 'Dispositivo amarrado' : 'Sin usar todavía'}
                  </span>
                  {l.last_used_at ? ' · último uso: ' + new Date(l.last_used_at).toLocaleString('es-BO') : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {l.link ? (
                    <button className={BTN_SKY} onClick={() => copy(l.link)}>Copiar link</button>
                  ) : (
                    <span className="self-center text-xs text-slate-500">Link antiguo: crea uno nuevo para poder copiarlo</span>
                  )}
                  <button className={BTN_LIGHT} onClick={() => act(l.id, { action: 'active', active: !l.active })}>
                    {l.active ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    className={BTN_LIGHT}
                    disabled={!l.bound}
                    onClick={() => { if (window.confirm('¿Liberar el dispositivo de ' + l.name + '?')) act(l.id, { action: 'reset' }); }}
                  >
                    Resetear dispositivo
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
