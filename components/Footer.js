'use client';
import { useSettings } from './SettingsProvider';
import { ArrowUpRight, Facebook, Instagram, MapPin, Music2 } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { config } from '../data/config';
import { waLink } from '../lib/utils';
import Brand from './Brand';

const links = [
  ['Catálogo', '/catalogo'],
  ['Cómo comprar', '/#como-pedir'],
  ['Preguntas frecuentes', '/#faq'],
  ['Soporte', '/#soporte'],
];

export default function Footer() {
  const site = useSettings();
  const socials = [
    site.instagram && { label: 'Instagram', href: site.instagram, Icon: Instagram },
    site.facebook && { label: 'Facebook', href: site.facebook, Icon: Facebook },
    site.tiktok && { label: 'TikTok', href: site.tiktok, Icon: Music2 },
    { label: 'WhatsApp', href: waLink(`Hola ${config.name} 👋`, site.whatsapp), Icon: WhatsAppIcon },
  ].filter(Boolean);

  return (
    <footer className="zg-footer border-t px-4 pb-28 pt-12 md:pb-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-current/10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_.7fr_1fr] lg:gap-12">
          <div>
            <a href="/" className="inline-flex items-center" aria-label={`Ir al inicio de ${config.name}`}>
              <Brand size="sm" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-6 text-gray-400">
              Tu próximo setup empieza aquí. Productos gamer y atención directa desde {config.city}.
            </p>
            <a
              href={config.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="zg-footer-location mt-5 inline-flex items-start gap-2 text-sm transition hover:text-accent"
            >
              <MapPin size={17} className="mt-0.5 shrink-0 text-accent" />
              <span>{config.address}<span className="block text-xs text-gray-400">Ver ubicación en el mapa</span></span>
              <ArrowUpRight size={15} className="mt-0.5 shrink-0" />
            </a>
          </div>

          <nav aria-label="Enlaces del sitio">
            <h2 className="zg-footer-heading">Explora</h2>
            <ul className="mt-4 grid gap-3">
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="zg-footer-link text-sm transition hover:text-accent">{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="zg-footer-heading">Conecta con nosotros</h2>
            <p className="mt-4 text-sm leading-6 text-gray-400">¿Tienes dudas sobre un producto? Te ayudamos a elegir.</p>
            <nav aria-label="Redes sociales y contacto" className="mt-4 flex flex-wrap gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="zg-footer-social inline-flex h-10 w-10 items-center justify-center rounded-xl border transition hover:border-accent hover:text-accent"
                >
                  <Icon size={18} />
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-5 text-xs leading-relaxed text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {config.name}. Todos los derechos reservados.</p>
          <p className="max-w-2xl sm:text-right">Las marcas mencionadas pertenecen a sus respectivos titulares. {config.name} no declara afiliación con ellas.</p>
        </div>
      </div>
    </footer>
  );
}
