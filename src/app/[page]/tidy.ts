// src/app/[page]/tidy.ts
// Українські переноси: коротке слово не висить у кінці рядка, число не відривається від одиниці, тире — від слова,
// а проміжок «2–4» і слово з дефісом («Івано-Франківська») не ламаються посередині.
const NBSP = '\u00a0';
const JOINER = '\u2060';

export const tidy = (text: string): string =>
  text
    .replace(/(?<=^|[\s(«])([а-яіїєґ]{1,2}) (?=\S)/giu, `$1${NBSP}`)
    .replace(/(\d) (?=\d|₴|[а-яіїєґ])/giu, `$1${NBSP}`)
    .replace(/(\d)–(?=\d)/g, `$1${JOINER}–${JOINER}`)
    .replace(/(?<=[а-яіїєґ])-(?=[а-яіїєґ])/giu, `-${JOINER}`)
    .replace(/ (?=[—–] )/g, NBSP)
    .replace(/(?<=[—–]) (?=[а-яіїєґ]{1,2}\u00a0)/giu, NBSP);
