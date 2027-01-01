import type { Metadata } from 'next';
import { Fraunces, Inter, Nunito, Outfit } from 'next/font/google';
import { siteConfig } from '@/config/site.config';
import { RouteTransitionLoader } from '@/components/ui/RouteTransitionLoader';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
});

// Tipografías de la landing (rediseño Figma V2). Nunito y Outfit siguen para el panel.
const fraunces = Fraunces({
  subsets: ['latin'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${siteConfig.name} — Traslados para Niños con Discapacidad`,
  description: siteConfig.description,
  icons: {
    icon: [{ url: siteConfig.logoSrc, type: 'image/png' }],
    shortcut: siteConfig.logoSrc,
    apple: siteConfig.logoSrc,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${nunito.variable} ${outfit.variable} ${fraunces.variable} ${inter.variable}`}>
      <body>
        <RouteTransitionLoader />
        {children}
      </body>
    </html>
  );
}
