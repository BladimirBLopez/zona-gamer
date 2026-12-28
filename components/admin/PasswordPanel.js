'use client';

import { useState } from 'react';
import { Eye, EyeOff, Check, Circle } from 'lucide-react';
import { toast } from 'sonner';

const EMPTY = { current: '', next: '', repeat: '' };
const FIELDS = [
  ['current', 'Contraseña actual', 'current-password'],
  ['next', 'Nueva contraseña', 'new-password'],
  ['repeat', 'Repite la nueva contraseña', 'new-password']
];

export default function PasswordPanel({ inputCls }) {
  const [form, setForm] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const rules = [
    ['Al menos 10 caracteres', form.next.length >= 10],
    ['Distinta de la actual', Boolean(form.next) && form.next !== form.current],
    ['Las dos contraseñas nuevas coinciden', Boolean(form.next) && form.next === form.repeat]
  ];
  const ready = Boolean(form.current) && rules.every(([, ok]) => ok);

  async function save(event) {
    event.preventDefault();
    if (!ready || saving) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current: form.current, next: form.next })
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) {
        throw new Error(result.error || 'No se pudo cambiar la contraseña.');
      }
      setForm(EMPTY);
      toast.success('Contraseña cambiada. Se cerraron las demás sesiones.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {FIELDS.map(([key, label, auto]) => (
          <label key={key} className="block text-sm font-medium text-gray-200">
            {label}
            <input
              type={show ? 'text' : 'password'}
              autoComplete={auto}
              maxLength={128}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className={`${inputCls} mt-1`}
            />
          </label>
        ))}
        <button type="button" onClick={() => setShow((s) => !s)} className="flex items-center gap-2 text-sm text-gray-300">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
          {show ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
        </button>
        <ul className="space-y-1 text-xs">
          {rules.map(([text, ok]) => (
            <li key={text} className={`flex items-center gap-2 ${ok ? 'text-emerald-300' : 'text-gray-400'}`}>
              {ok ? <Check size={14} /> : <Circle size={14} />}
              {text}
            </li>
          ))}
        </ul>
        {error && (
          <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 p-2 text-xs text-red-200">
            {error}
          </p>
        )}
      </div>
      <div className="border-t border-white/10 p-4">
        <button type="submit" disabled={!ready || saving} className="w-full rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? 'Cambiando...' : 'Cambiar contraseña'}
        </button>
      </div>
    </form>
  );
}
