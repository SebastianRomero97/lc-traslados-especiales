import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { siteConfig } from '@/config/site.config';
import { RouteTransitionLoader } from '@/components/ui/RouteTransitionLoader';
import './globals.css';
import './panel-theme.css';
import './ui-controls.css';

/*
 * Fuentes self-hosted (archivos en src/app/fonts, licencia SIL OFL).
 * Antes se bajaban de Google Fonts en cada build y el build de Vercel
 * fallaba cuando Google devolvía una URL sin extensión.
 */
const nunito = localFont({
  src: './fonts/nunito-variable.woff2',
  weight: '200 1000',
  variable: '--font-nunito',
  display: 'swap',
});

const outfit = localFont({
  src: './fonts/outfit-variable.woff2',
  weight: '100 900',
  variable: '--font-outfit',
  display: 'swap',
});

// Tipografías de la landing (rediseño Figma V2). Nunito y Outfit siguen para el panel.
const fraunces = localFont({
  src: './fonts/fraunces-variable.woff2',
  weight: '100 900',
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = localFont({
  src: './fonts/inter-variable.woff2',
  weight: '100 900',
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
