'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Home, Search, MapPin } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { useSettings } from './SettingsProvider';
import { waLink } from '../lib/utils';

const items = [
  { id: 'inicio', label: 'Inicio', href: '/#inicio', Icon: Home },
  { id: 'catalogo', label: 'Catálogo', href: '/catalogo', Icon: Search },
  { id: 'ubicacion', label: 'Ubicación', href: '/#ubicacion', Icon: MapPin },
];

export default function BottomNav() {
  const pathname = usePathname();
  const site = useSettings();
  const [active, setActive] = useState(
    pathname === '/catalogo' ? 'catalogo' : 'inicio'
  );

  useEffect(() => {
    if (pathname === '/catalogo') {
      setActive('catalogo');
      return;
    }

    const update = () => {
      const line = window.innerHeight * 0.4;
      let current = 'inicio';

      ['inicio', 'ubicacion'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) {
          current = id;
        }
      });

      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-3 bottom-3 z-50 md:hidden"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="nav-pill flex gap-1 rounded-3xl p-1.5">
        {items.map(({ id, label, href, Icon }) => {
          const on = active === id;
          return (
            <a
              key={id}
              href={href}
              aria-current={on ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-semibold transition-all duration-200 ${
                on ? 'bg-accent text-white' : 'text-gray-400 active:bg-white/5'
              }`}
            >
              <Icon size={20} strokeWidth={on ? 2.4 : 2} />
              <span>{label}</span>
            </a>
          );
        })}
        <a
          href={waLink('Hola Zona Gamer 👋', site.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 flex-col items-center gap-1 rounded-2xl bg-[#25D366] py-2.5 text-[11px] font-semibold text-white"
        >
          <WhatsAppIcon size={20} />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  );
}
