import CleanUrls from '../components/CleanUrls';
import './globals.css';
import SettingsProvider from '../components/SettingsProvider';
import { getSiteSettings } from '../lib/settings';
import { Analytics } from '@vercel/analytics/next';
import { Space_Grotesk, Inter } from 'next/font/google';

const display = Space_Grotesk({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata = {
  metadataBase: new URL('https://zona-gamer.store'),
  title: 'Zona Gamer | Tienda gamer en Bolivia',
  openGraph: {
    title: 'Zona Gamer | Tienda gamer: sillas, cámaras, proyectores y más',
    description: 'Productos gamer para tu setup. Elige el tuyo y pídelo por WhatsApp.',
    url: '/',
    siteName: 'Zona Gamer',
    locale: 'es_BO',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Zona Gamer' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  description: 'Tienda gamer: sillas, cámaras, proyectores, mousepads y mesas. Pide por WhatsApp.',
};

export const viewport = { themeColor: '#060c16' };

const themeScript = `try{var t=localStorage.getItem('zg-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}`;

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-body">
        <SettingsProvider value={settings}>{children}</SettingsProvider>
        <CleanUrls />
        <Analytics />
      </body>
    </html>
  );
}
