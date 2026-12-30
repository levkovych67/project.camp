// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Geologica } from 'next/font/google';
import { Footer } from '@/widgets/Chrome/Footer';
import { Header } from '@/widgets/Chrome/Header';
import './globals.scss';

// Одна родина на весь сайт: заголовки — з рукописною віссю CRSV, текст — рівний і легкий
const geologica = Geologica({
  subsets: ['cyrillic', 'latin'],
  axes: ['CRSV', 'SHRP', 'slnt'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Проєкт Табір — дитячий табір у Карпатах', template: '%s — Проєкт Табір' },
  description: 'Табір для всіх дітей 9–18 років у Карпатах. Оберіть цінність, локацію та дати заїзду.',
};

export const viewport: Viewport = { themeColor: '#edf2ec' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk" className={geologica.variable}>
      <body suppressHydrationWarning>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
