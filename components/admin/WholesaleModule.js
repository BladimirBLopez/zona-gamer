'use client';

import { useCallback, useEffect, useState } from 'react';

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
  const [name, setName] = useState('');
  const [newLink, setNewLink] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/wholesale', { credentials: 'same-origin' });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'Error');
      setLinks(j.links);
    } catch (e) {
      setMsg(e.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = async () => {
    setBusy(true); setMsg(''); setNewLink('');
    try {
      const j = await call('/api/admin/wholesale', 'POST', { name });
      setNewLink(j.link); setName('');
      await load();
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };

  const act = async (id, body) => {
    setMsg('');
    try { await call(`/api/admin/wholesale/${id}`, 'PATCH', body); await load(); }
    catch (e) { setMsg(e.message); }
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); setMsg('Link copiado'); }
    catch { setMsg('No se pudo copiar, mantén presionado el link'); }
  };

  const btn = 'rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold';

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <a href="/admin" className="text-sm text-gray-400">← Volver al admin</a>
      <h1 className="mt-3 text-2xl font-bold">Links mayoristas</h1>
      <p className="mt-1 text-sm text-gray-400">
        Cada link es para una persona y se amarra a su primer dispositivo.
      </p>

      <div className="mt-5 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre (ej. Celín)"
          maxLength={80}
          className="flex-1 rounded-xl border border-white/15 bg-transparent px-3 py-2 text-sm"
        />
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

      {msg ? <p className="mt-3 text-sm text-amber-300">{msg}</p> : null}

      <ul className="mt-6 space-y-3">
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
