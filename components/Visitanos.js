'use client';
import { useSettings } from './SettingsProvider';
import { MapPin, Clock, Navigation } from 'lucide-react';
import { config } from '../data/config';
import { waLink } from '../lib/utils';
import WhatsAppIcon from './WhatsAppIcon';

export default function Visitanos() {
  const site = useSettings();
  return (
    <section id="ubicacion" className="panel mx-auto grid max-w-7xl scroll-mt-28 gap-6 p-5 sm:p-8 lg:grid-cols-2">
      <div className="flex flex-col justify-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Tienda física</p>
        <h2 className="mt-2 text-3xl sm:text-4xl">Visítanos en <span className="text-accent">Santa Cruz</span></h2>
        <div className="glass mt-5 flex gap-3 rounded-2xl p-4">
          <MapPin size={20} className="shrink-0 text-accent" />
          <p className="text-sm font-bold uppercase">{config.address}</p>
        </div>
        {site.schedule ? (
          <div className="glass mt-3 flex gap-3 rounded-2xl p-4">
            <Clock size={20} className="shrink-0 text-accent" />
            <p className="text-sm font-bold">{site.schedule}</p>
          </div>
        ) : null}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a href={waLink('Hola Zona Gamer, quiero visitar la tienda', site.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-extrabold uppercase text-white">
            <WhatsAppIcon size={18} /> WhatsApp
          </a>
          <a href={config.maps} target="_blank" rel="noopener noreferrer" className="glass flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold uppercase">
            <Navigation size={16} /> Cómo llegar
          </a>
        </div>
      </div>
      <iframe title="Mapa de la tienda" loading="lazy" src="https://www.google.com/maps?q=Shopping+Neval,+Santa+Cruz+de+la+Sierra&z=17&output=embed" className="h-72 w-full rounded-2xl border border-white/10 lg:h-full lg:min-h-[22rem]" />
    </section>
  );
}
