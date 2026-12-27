import { MapPin, Navigation } from 'lucide-react';
import { config } from '../data/config';

export default function Visitanos() {
  return (
    <section id="ubicacion" className="mx-auto max-w-7xl scroll-mt-24 px-3 py-10 sm:px-4">
      <div className="flex flex-col items-start gap-5 rounded-3xl border border-accent/30 bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-white">
            <MapPin size={22} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Visítanos</p>
            <h2 className="mt-1 font-display text-2xl font-bold">{config.address}</h2>
            {config.schedule ? <p className="mt-1 text-sm text-gray-400">{config.schedule}</p> : null}
          </div>
        </div>
        <a href={config.maps} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90 sm:w-auto">
          <Navigation size={16} /> Cómo llegar
        </a>
      </div>
    </section>
  );
}
