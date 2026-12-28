'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const go = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

const clean = () =>
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);

export default function CleanUrls() {
  const pathname = usePathname();

  // Si se llega con #seccion (desde otra página o un enlace), baja y limpia
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const timer = setTimeout(() => { go(id); clean(); }, 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  // En la misma página, baja sin cambiar la dirección
  useEffect(() => {
    const onClick = (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href*="#"]');
      if (!link || link.target === '_blank') return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      const id = url.hash.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      setTimeout(() => go(id), 100); // espera a que se cierre el menú
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
