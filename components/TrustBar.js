import { Headphones, PackageCheck, MessageCircle } from 'lucide-react';

const items = [
  { Icon: MessageCircle, title: 'Pedido directo', text: 'Por WhatsApp' },
  { Icon: Headphones, title: 'Asesoría', text: 'Antes de comprar' },
  { Icon: PackageCheck, title: 'Disponibilidad', text: 'Confirmada' },
];

export default function TrustBar() {
  return (
    <section className="mx-auto max-w-7xl px-3 pt-4 sm:px-4">
      <ul className="grid grid-cols-3 gap-2 sm:gap-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="glass flex flex-col items-center gap-2 rounded-2xl p-3 text-center sm:flex-row sm:p-4 sm:text-left">
            <Icon size={22} className="shrink-0 text-accent" />
            <span>
              <span className="block text-xs font-bold sm:text-sm">{title}</span>
              <span className="block text-[11px] text-gray-400 sm:text-xs">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
