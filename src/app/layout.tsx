import type { Metadata, Viewport } from 'next';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:4173';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'AETHER — Beyond Living · Vesper Lake Residence',
  description:
    'A cinematic web experience for Vesper Lake Residence, a fictional single-storey house of limestone, walnut and glass on an imaginary Patagonian lake.',
  openGraph: {
    title: 'AETHER — Beyond Living',
    description: 'A fictional residence held between the rock and the lake. A cinematic web experience.',
    images: [{ url: '/assets/aether/hero/arrival-1280.jpg', width: 1280, height: 720, alt: 'Vesper Lake Residence at golden hour' }],
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#171A18',
  colorScheme: 'dark',
};

/**
 * Runs before first paint: marks JS availability and, only when the user
 * accepts motion, enables the hero's pre-animation state. If the app bundle
 * fails to start within 4 s the class is removed so content never stays hidden.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');if(window.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');setTimeout(function(){if(!d.classList.contains('hero-ready'))d.classList.remove('motion')},6000)}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
