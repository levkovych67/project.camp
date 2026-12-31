// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Geologica } from 'next/font/google';
import { headers } from 'next/headers';
import { Stickers } from '@/widgets/Brand/Stickers';
import { Footer } from '@/widgets/Chrome/Footer';
import { Header } from '@/widgets/Chrome/Header';
import { SITE } from '@/shared/site';
import './globals.scss';

// Одна родина на весь сайт: заголовки — з рукописною віссю CRSV, текст — рівний і легкий
const geologica = Geologica({
  subsets: ['cyrillic', 'latin'],
  axes: ['CRSV', 'SHRP', 'slnt'],
  variable: '--font-geologica',
  display: 'swap',
});

const metadata: Metadata = {
  title: { default: 'Проєкт Табір — дитячий табір у Карпатах', template: '%s — Проєкт Табір' },
  description: 'Табір для всіх дітей 9–18 років у Карпатах. Оберіть цінність, локацію та дати заїзду.',
  openGraph: { type: 'website', locale: 'uk_UA', siteName: SITE.name },
  twitter: { card: 'summary_large_image' },
};

// Адреса для прев'ю в месенджерах береться із запиту, тому зміна домену не потребує правок у коді
export async function generateMetadata(): Promise<Metadata> {
  const request = await headers();
  const host = request.get('x-forwarded-host') ?? request.get('host');
  const protocol = request.get('x-forwarded-proto') ?? 'http';
  return { ...metadata, metadataBase: host ? new URL(`${protocol}://${host}`) : undefined };
}

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-scroll-behavior: плавно їдемо лише до якоря, а нова сторінка відкривається одразу згори
    <html lang="uk" className={geologica.variable} data-scroll-behavior="smooth">
      <body suppressHydrationWarning>
        <a className="skip-link" href="#vmist">
          До вмісту
        </a>
        <Header />
        <main id="vmist">{children}</main>
        <Footer />
        <Stickers />
      </body>
    </html>
  );
}
