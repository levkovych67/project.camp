// Дані каталогу й обіцянки технічного завдання: чотири цінності по чотири локації, ціни зі старого сайту,
// ФОП на кожну локацію, три варіанти моделі на цінність, точний текст кнопки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { VALUE_MODELS } from '../src/widgets/models/registry.ts';
import { PAGES } from '../src/shared/content/pages.ts';
import { FOOTER_NAV, NAV } from '../src/shared/site.ts';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const data = (name) => JSON.parse(read(`src/server/data/${name}.json`));
const values = data('values');
const locations = data('locations');
const shifts = data('shifts');
const fops = data('fops');
const pricing = data('pricing');

test('four values, named as the owner named them', () => {
  assert.deepEqual(values.map((v) => v.title), ['Вільність', 'Свідомість', 'Духовність', 'Проактивність']);
});

test('every value offers exactly four existing locations, and every location is offered somewhere', () => {
  const slugs = new Set(locations.map((l) => l.slug));
  for (const value of values) {
    assert.equal(value.locations.length, 4, value.title);
    assert.equal(new Set(value.locations).size, 4, value.title);
    for (const slug of value.locations) assert.ok(slugs.has(slug), `${value.title}: ${slug}`);
  }
  for (const slug of slugs) assert.ok(values.some((v) => v.locations.includes(slug)), slug);
});

test('the dictated names are among the locations', () => {
  const names = locations.map((l) => l.name);
  assert.ok(names.includes('Білий кінь'));
  assert.ok(names.includes("Галицьке подвір'я"));
});

test('every location is bound to its own FOP on the backend', () => {
  const ids = fops.map((f) => f.id);
  assert.equal(new Set(ids).size, fops.length);
  for (const location of locations) {
    const fop = fops.find((f) => f.id === location.fopId);
    assert.ok(fop, location.name);
    assert.equal(fop.location, location.slug);
  }
  assert.equal(new Set(locations.map((l) => l.fopId)).size, locations.length);
});

test('FOP requisites never reach the browser: public views drop fopId', () => {
  const repo = read('src/server/repo.ts');
  assert.match(repo, /locationView = \(\{ fopId: _fopId, \.\.\.view \}/);
  assert.doesNotMatch(read('src/app/api/locations/route.ts'), /fops/);
});

test('every location has its own 3D house', () => {
  const houses = read('src/widgets/models/houses.tsx');
  const models = locations.map((l) => l.model);
  assert.equal(new Set(models).size, locations.length);
  for (const model of models) assert.ok(houses.includes(`${model.includes('-') ? `'${model}'` : model}: `), model);
});

test('prices are the ones on the old site: 21 000 per shift, 4 000 deposit, transfers one way', () => {
  for (const shift of shifts) {
    assert.equal(shift.price, 21000, shift.id);
    assert.equal(shift.deposit, 4000, shift.id);
  }
  assert.equal(pricing.deposit, 4000);
  assert.deepEqual(pricing.transfers, [
    { city: 'Київ', oneWay: 2250 },
    { city: 'Львів', oneWay: 1300 },
    { city: 'Ворохта', oneWay: 600 },
    { city: 'Верховина', oneWay: 0 },
  ]);
});

test('the shift that is on sale on the old site is in the data as it is there', () => {
  const real = shifts.filter((s) => s.source === 'site');
  assert.equal(real.length, 1);
  assert.deepEqual(
    { start: real[0].start, end: real[0].end, ages: real[0].ages, siteName: real[0].siteName, location: real[0].location },
    { start: '2027-01-04', end: '2027-01-10', ages: { min: 13, max: 17 }, siteName: 'Зимовий Патмос', location: 'kryvopilska-khyzha' }
  );
});

test('shifts belong to existing locations, fit their capacity and do not overlap on one location', () => {
  for (const shift of shifts) {
    const location = locations.find((l) => l.slug === shift.location);
    assert.ok(location, shift.id);
    assert.ok(shift.capacity <= location.capacity, shift.id);
    assert.ok(shift.start < shift.end, shift.id);
    assert.ok(shift.ages.min <= shift.ages.max, shift.id);
  }
  for (const location of locations) {
    const own = shifts.filter((s) => s.location === location.slug).sort((a, b) => a.start.localeCompare(b.start));
    for (let i = 1; i < own.length; i++) assert.ok(own[i - 1].end < own[i].start, `${location.name}: ${own[i].id}`);
  }
  assert.equal(new Set(shifts.map((s) => s.id)).size, shifts.length);
});

test('a shift with the 9–16 age range from the brief exists and keeps that range', () => {
  assert.ok(shifts.some((s) => s.ages.min === 9 && s.ages.max === 16));
});

test('every value has three model variants, each with a scene', () => {
  const scenes = read('src/widgets/models/values.tsx');
  for (const value of values) {
    const variants = VALUE_MODELS[value.slug];
    assert.equal(variants?.length, 3, value.title);
    for (const variant of variants) assert.ok(scenes.includes(`'${value.slug}/${variant.key}'`), `${value.slug}/${variant.key}`);
  }
});

test('the button on every value block reads exactly «Обрати» and leads to the trip chooser', () => {
  const hero = read('src/widgets/ValueHeroes/ValueHero.tsx');
  assert.match(hero, /href=\{`\/obraty\/\$\{value\.slug\}`\}>\s*Обрати\s*<\/Link>/);
});

test('the home page shows the camp name and keeps the long texts on inner pages', () => {
  const home = read('src/app/page.tsx');
  assert.match(home, /Проєкт Табір/);
  assert.doesNotMatch(home, /qa:|Часті питання<\/h/);
});

test('every navigation link leads to an existing page', () => {
  const pages = new Set(PAGES.map((p) => p.slug));
  for (const { href } of [...NAV, ...FOOTER_NAV]) {
    const path = href.split('#')[0].replace(/^\//, '');
    if (!path) continue;
    assert.ok(pages.has(path) || existsSync(new URL(`src/app/${path}/page.tsx`, root)), href);
  }
});

test('every section of the old site has a place in the new structure', () => {
  const slugs = PAGES.map((p) => p.slug);
  assert.deepEqual(slugs.sort(), ['dostupnist', 'komanda', 'oplata-i-transfer', 'pro-nas', 'prohrama', 'pytannia', 'yak-zabroniuvaty']);
});
