'use client';
import { useSettings } from './SettingsProvider';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { optImg } from '../lib/img-url';
import { waLink, fmt } from '../lib/utils';
import WhatsAppIcon from './WhatsAppIcon';

export default function Hero({ products }) {
  const site = useSettings();
  const star =
    products.find((p) => p.id === 2 && p.image) ||
    products.find((p) => p.category === 'Sillas gamer' && p.image);

  return (
    <section id="inicio" className="relative scroll-mt-24 px-3 pt-4 sm:px-4 sm:pt-8">
      <div className="zg-hero relative mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-3xl border border-white/10 bg-card px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-2">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Tienda gamer en Bolivia</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Lleva tu setup <span className="text-accent">al siguiente nivel</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-gray-400 lg:mx-0">
            Sillas gamer, accesorios y más. Elige tu producto y pídelo directo por WhatsApp.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/catalogo" className="flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90">
              Ver catálogo <ArrowRight size={16} />
            </Link>
            <a href={waLink('Hola Zona Gamer, quiero asesoría', site.whatsapp)} target="_blank" rel="noopener noreferrer" className="glass flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold">
              <WhatsAppIcon size={18} /> Pedir asesoría
            </a>
          </div>
        </div>
        {star ? (
          <Link href={`/producto/${star.slug}`} className="zg-stage relative mx-auto block w-full max-w-md overflow-hidden rounded-2xl bg-[#f1f1f4] text-slate-900">
            <img src={optImg(star.image, 700)} alt={star.name} fetchPriority="high" className="aspect-square w-full object-contain p-3" />
            <span className="flex items-center justify-between gap-3 bg-white px-4 py-3 text-sm font-semibold">
              <span className="line-clamp-1">{star.name}</span>
              <span className="shrink-0 font-extrabold">{star.price > 0 ? `Bs ${fmt(star.price)}` : 'Consultar'}</span>
            </span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
