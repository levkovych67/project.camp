// src/widgets/Brand/Stickers.tsx
// Малюнки поверх фото приклеюються, як наліпки: один раз, коли до них догортали. Ховає їх цей самий скрипт, тож без
// нього вони просто стоять на місці. Те, що видно одразу після відкриття сторінки, не рухається.
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Збірка стискає «260ms» до «.26s», а WAAPI чекає мілісекунд */
const toMs = (time: string) => Number.parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000);

export const Stickers = () => {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const style = getComputedStyle(document.documentElement);
    const timing = {
      duration: toMs(style.getPropertyValue('--motion-stick')),
      easing: style.getPropertyValue('--motion-ease').trim(),
    };
    const waiting = new Map<Element, SVGElement>();
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const art = waiting.get(target);
          if (!isIntersecting || !art) return;
          seen.unobserve(target);
          waiting.delete(target);
          art.style.opacity = '';
          art.animate([{ opacity: 0, scale: 0.9, rotate: '-6deg' }, { opacity: 1, scale: 1, rotate: '0deg' }], timing);
        }),
      { rootMargin: '0px 0px -18% 0px' }
    );
    document.querySelectorAll('[data-sticker]').forEach((box) => {
      // Полотно малюнка буває на все фото, тоді рухається лише сам малюнок усередині
      const art = box.querySelector<SVGElement>('[data-art]') ?? (box as SVGElement);
      if (box.getBoundingClientRect().top < window.innerHeight) return;
      art.style.opacity = '0';
      waiting.set(box, art);
      seen.observe(box);
    });
    return () => {
      seen.disconnect();
      waiting.forEach((art) => (art.style.opacity = ''));
    };
  }, [path]);

  return null;
};
