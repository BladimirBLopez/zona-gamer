'use client';
import { useSettings } from './SettingsProvider';

export default function Banner() {
  const site = useSettings();
  if (!site.banner_active || (!site.banner_text && !site.banner_image)) return null;

  const content = (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-card">
      {site.banner_image ? (
        <img
          src={site.banner_image.replace('/upload/', '/upload/f_auto,q_auto,w_1600/')}
          alt={site.banner_text || 'Promoción'}
          className="block h-auto w-full"
        />
      ) : null}
      {site.banner_text ? (
        <p className="px-4 py-3 text-center text-sm font-semibold">{site.banner_text}</p>
      ) : null}
    </div>
  );

  const external = site.banner_link.startsWith('https://');

  return (
    <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-4">
      {site.banner_link ? (
        <a
          href={site.banner_link}
          className="block"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {content}
        </a>
      ) : content}
    </div>
  );
}
