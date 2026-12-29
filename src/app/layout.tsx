import type { Metadata } from 'next';
import {
  Anton,
  Bebas_Neue,
  Cormorant_Garamond,
  Instrument_Sans,
  Instrument_Serif,
  Space_Grotesk,
} from 'next/font/google';
import { brandConfig } from '@/lib/brand-config';
import './globals.css';

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument-serif',
  display: 'swap',
});

const sans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

/* Fontes características de cada era (contrato em src/lib/era-brand.ts). */
const eraDsm = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-era-dsm',
  display: 'swap',
});

const eraWwafa = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-era-wwafa',
  display: 'swap',
});

const eraHte = Cormorant_Garamond({
  subsets: ['latin'],
  weight: '600',
  style: 'italic',
  variable: '--font-era-hte',
  display: 'swap',
});

const eraHmhas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-era-hmhas',
  display: 'swap',
});

export const metadata: Metadata = {
  title: brandConfig.storeName,
  description: brandConfig.description,
};

const themeScript = `(function(){try{var t=localStorage.getItem('eilish-tv-theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={brandConfig.locale}
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${eraDsm.variable} ${eraWwafa.variable} ${eraHte.variable} ${eraHmhas.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-ui antialiased">{children}</body>
    </html>
  );
}
