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

export default function WholesaleModule() {
  const [links, setLinks] = useState([]);
  const [products, setProducts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [q, setQ] = useState('');
  const [missing, setMissing] = useState(false);
  const [name, setName] = useState('');
  const [newLink, setNewLink] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [savingId, setSavingId] = useState(null);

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

  const saveRow = async (p) => {
    const raw = String(drafts[p.id] ?? '').trim().replace(',', '.');
    if (raw && !/^\d+(\.\d{1,2})?$/.test(raw)) {
      setMsg('Precio inválido en ' + p.name + ' (máximo 2 decimales)');
      return;
    }
    setSavingId(p.id); setMsg('');
    try {
      await call('/api/admin/wholesale-prices', 'PATCH', {
        id: p.id,
        wholesale_price: raw ? Number(raw) : null
      });
      setDrafts((d) => { const n = { ...d }; delete n[p.id]; return n; });
      await loadProducts();
      setMsg('Guardado: ' + p.name);
    } catch (e) { setMsg(e.message); }
    setSavingId(null);
  };

  const withPrice = products.filter((p) => p.wholesale_price != null).length;

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return products.filter((p) =>
      (!missing || p.wholesale_price == null) &&
      (!t || (p.name + ' ' + (p.brand || '')).toLowerCase().includes(t))
    );
  }, [products, q, missing]);

  const btn = 'rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold';
  const field = 'rounded-xl border border-white/15 bg-transparent px-3 py-2 text-sm';

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <a href="/admin" className="text-sm text-gray-400">← Volver al admin</a>
      <h1 className="mt-3 text-2xl font-bold">Mayoristas</h1>

      {msg ? <p className="mt-3 text-sm text-amber-300">{msg}</p> : null}

      <h2 className="mt-6 text-lg font-bold">Precios por mayor</h2>
      <p className="mt-1 text-sm text-gray-400">
        {withPrice} de {products.length} productos con precio mayorista. Solo esos aparecen en la lista privada. Vacío = no aparece.
      </p>

      <div className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto" className={field + ' flex-1'} />
        <button type="button" onClick={() => setMissing(!missing)} className={btn + (missing ? ' bg-white/10' : '')}>
          Sin precio
        </button>
      </div>

      <ul className="mt-4 space-y-2">
        {shown.length === 0 ? <li className="text-sm text-gray-400">No hay productos.</li> : null}
        {shown.map((p) => {
          const current = p.wholesale_price == null ? '' : String(Number(p.wholesale_price));
          const value = drafts[p.id] ?? current;
          const dirty = p.id in drafts && drafts[p.id] !== current;
          return (
            <li key={p.id} className="rounded-xl border border-white/10 p-3">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-gray-400">
                {p.brand} · Público: Bs {Number(p.price)}{p.active === false ? ' · Oculto' : ''}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-400">Mayorista Bs</span>
                <input
                  value={value}
                  onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                  inputMode="decimal"
                  placeholder="vacío"
                  className={field + ' w-28'}
                />
                <button
                  type="button"
                  className={btn}
                  disabled={!dirty || savingId === p.id}
                  onClick={() => saveRow(p)}
                >
                  {savingId === p.id ? '...' : 'Guardar'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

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
