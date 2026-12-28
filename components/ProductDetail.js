'use client';
import { useSettings } from './SettingsProvider';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Share2, Check, X, ZoomIn, Scale, RotateCw, Move, Layers, Monitor, Sun, Maximize, Cpu, Wifi, Battery, SlidersHorizontal } from 'lucide-react';
import { config } from '../data/config';
import { fmt, waLink, orderMsg, productUrl, stockInfo } from '../lib/utils';
import WhatsAppIcon from './WhatsAppIcon';
import { productPresentation } from '../lib/product-presentation';
import ProductCard from './ProductCard';

export default function ProductDetail({ p, related = [] }) {
  const site = useSettings();
  const images = p.gallery && p.gallery.length ? p.gallery : [p.image];
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [copied, setCopied] = useState(false);
  const priceText = p.price > 0 ? `${p.from ? 'Desde ' : ''}Bs ${fmt(p.price)}` : 'Consultar precio';

  const iconMap = { monitor: Monitor, sun: Sun, maximize: Maximize, cpu: Cpu, wifi: Wifi, battery: Battery, sliders: SlidersHorizontal, scale: Scale, rotate: RotateCw, move: Move, layers: Layers };
  const presentation = productPresentation(p);
  const specs = presentation.highlighted.map(([k, v, ic]) => ({ Icon: iconMap[ic] || SlidersHorizontal, k, v }));
  const availability = stockInfo(p.stock);
  const title = p.brand && p.name.toLowerCase().startsWith(p.brand.toLowerCase() + ' ')
    ? p.name.slice(p.brand.length + 1) : p.name;

  const share = async () => {
    const url = productUrl(p);
    try {
      if (navigator.share) {
        await navigator.share({ title: p.name, text: `${p.name} en ${config.name}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };

  const cta = (className, label) => (
      <a
        href={waLink(orderMsg(p), site.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        className={`items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] py-3.5 font-bold text-white transition hover:bg-[#1ebe5b] active:scale-95 ${className}`}
      >
        <WhatsAppIcon size={20} /> {label}
      </a>
    );

  return (
    <section className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:pt-10 md:pb-10">
      <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1.5 text-sm text-gray-400">
        <Link href="/catalogo" className="transition hover:text-accent">Catálogo</Link>
        <ChevronRight size={14} />
        <span>{p.category}</span>
        <ChevronRight size={14} />
        <span className="text-gray-200">{p.name}</span>
      </nav>

      <div className="mt-6 grid items-start gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <button
            type="button"
            onClick={() => setZoom(true)}
            aria-label="Ampliar imagen"
            className="zg-detail-image relative block aspect-square w-full overflow-hidden rounded-3xl"
          >
            <img src={images[idx]} alt={p.name} className="h-full w-full object-contain p-4" />
            <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
              <ZoomIn size={14} /> Ampliar
            </span>
          </button>
          {images.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Foto ${i + 1}`}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#f1f1f4] transition ${
                    idx === i ? 'border-accent' : 'border-white/10'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="uppercase tracking-[0.2em] text-accent">{p.brand}</span>
            {p.badge ? <span className="rounded-full bg-accent px-2.5 py-0.5 text-white">{p.badge}</span> : null}
          </div>

          <div className="mt-3 flex items-start justify-between gap-3">
              <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
            <button
              type="button"
              onClick={share}
              aria-label="Compartir"
              className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition hover:border-accent/50 active:scale-95"
            >
              {copied ? <Check size={18} className="text-accent" /> : <Share2 size={18} />}
            </button>
          </div>
          {p.colors ? <p className="mt-1 text-gray-400">{p.colors}</p> : null}

          <p className="zg-availability mt-4"><span className={p.stock <= 0 ? 'zg-stock-out' : p.stock <= 3 ? 'zg-stock-low' : 'zg-stock-in'} />{availability.label}</p>

          <p className="mt-5 font-display text-4xl font-extrabold">{priceText}</p>
          {copied ? <p className="mt-1 text-xs text-accent">Link copiado.</p> : null}

          {specs.length ? (
            <div className="mt-6">
              <h2 className="zg-detail-label">Datos destacados</h2>
              <div className="zg-spec-grid mt-3">
              {specs.map(({ Icon, k, v }) => (
                <div key={k} className="zg-spec">
                  <span className="zg-spec-icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-gray-400">{k}</span>
                    <span className="mt-1 block break-words font-display text-base font-bold leading-snug">{v}</span>
                  </span>
                </div>
              ))}
              </div>
            </div>
          ) : null}

          {cta('mt-6 hidden w-full md:flex', 'Consultar por WhatsApp')}
        </div>
      </div>

      {(p.description || presentation.features.length > 0 || presentation.additionalCards.length > 0) && (
        <section className="zg-detail-info mt-12" aria-label="Información del producto">
          {p.description && <div className="zg-info-block">
            <p className="zg-detail-label">El producto</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Descripción</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-300">{p.description}</p>
          </div>}
          {(presentation.features.length > 0 || presentation.additionalCards.length > 0) && <div className="zg-info-block">
            <p className="zg-detail-label">Más información</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Características adicionales</h2>
            <ul className="zg-feature-list mt-4">
              {presentation.additionalCards.map(([k, v], i) => <li key={`card-${i}`}><Check size={16} /><span><strong>{k}</strong> · {v}</span></li>)}
              {presentation.features.map((f, i) => <li key={`feature-${i}`}><Check size={16} /><span>{f}</span></li>)}
            </ul>
          </div>}
        </section>
      )}

      {related.length > 0 ? (
        <div className="mt-14">
          <h2 className="font-display text-xl font-bold sm:text-2xl">Otras opciones</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </div>
      ) : null}

      <div
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-card px-4 pt-3 md:hidden"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase tracking-wider text-gray-500">{p.name}</p>
            <p className="truncate text-lg font-extrabold leading-tight">{priceText}</p>
          </div>
          {cta('flex shrink-0 px-5', 'Consultar')}
        </div>
      </div>

      {zoom ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3" onClick={() => setZoom(false)}>
          <button
            type="button"
            onClick={() => setZoom(false)}
            aria-label="Cerrar"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2.5 text-white"
          >
            <X size={20} />
          </button>
          <img src={images[idx]} alt={p.name} className="max-h-full max-w-full rounded-2xl bg-[#f1f1f4] object-contain" />
        </div>
      ) : null}
    </section>
  );
}
