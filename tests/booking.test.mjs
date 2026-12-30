// Заявка на заїзд: сервер сам рахує гроші, перевіряє місця, вік і прив'язує ФОПа локації.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildBooking } from '../src/entities/camp/booking.ts';

const data = (name) => JSON.parse(readFileSync(new URL(`../src/server/data/${name}.json`, import.meta.url), 'utf8'));
const catalog = {
  values: data('values'),
  locations: data('locations'),
  shifts: data('shifts'),
  pricing: data('pricing'),
};
const ctx = { today: '2026-12-30', now: '2026-12-30T10:00:00.000Z', number: 'PT-TEST-0001', taken: 0 };
const input = (over = {}) => ({
  value: 'svidomist',
  location: 'kryvopilska-khyzha',
  shift: 'kryvopilska-khyzha-2027-01-04',
  children: [{ name: 'Соломія', birth: '2012-05-01' }],
  parent: { name: 'Олена Коваль', phone: '073 110 24 40' },
  transferCity: 'Львів',
  ...over,
});

test('a valid request becomes a booking with server-side totals and the FOP of the location', () => {
  const res = buildBooking(input(), catalog, ctx);
  assert.equal(res.ok, true);
  const b = res.booking;
  assert.equal(b.number, 'PT-TEST-0001');
  assert.equal(b.status, 'new');
  assert.equal(b.fopId, 'fop-kryvopilska-khyzha');
  assert.equal(b.parent.phone, '+380731102440');
  assert.equal(b.children[0].age, 14);
  assert.deepEqual(b.ages, { min: 13, max: 17 });
  assert.deepEqual(b.totals, { total: 21000, deposit: 4000, remainder: 17000, transfer: 2600, grand: 23600 });
});

test('two children double the price and the deposit', () => {
  const res = buildBooking(
    input({ children: [{ name: 'Соломія', birth: '2012-05-01' }, { name: 'Марко', birth: '2011-02-11' }], transferCity: 'self' }),
    catalog,
    ctx
  );
  assert.equal(res.ok, true);
  assert.deepEqual(res.booking.totals, { total: 42000, deposit: 8000, remainder: 34000, transfer: 0, grand: 42000 });
});

test('prices sent by the client are ignored', () => {
  const res = buildBooking({ ...input(), price: 1, totals: { total: 1 } }, catalog, ctx);
  assert.equal(res.booking.totals.total, 21000);
});

test('a location that is not part of the chosen value is rejected', () => {
  const res = buildBooking(input({ value: 'vilnist' }), catalog, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.location);
});

test('a shift of another location is rejected', () => {
  const res = buildBooking(input({ shift: 'kychera-2027-03-22' }), catalog, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.shift);
});

test('a shift that has already started cannot be booked', () => {
  const res = buildBooking(input(), catalog, { ...ctx, today: '2027-01-05' });
  assert.equal(res.ok, false);
  assert.ok(res.errors.shift);
});

test('more children than free seats is rejected with the number of seats left', () => {
  const res = buildBooking(input(), catalog, { ...ctx, taken: 70 });
  assert.equal(res.ok, false);
  assert.match(res.errors.children, /місць/);
});

test('a child outside the age range of the shift is rejected by name', () => {
  const res = buildBooking(input({ children: [{ name: 'Іванко', birth: '2017-03-03' }] }), catalog, ctx);
  assert.equal(res.ok, false);
  assert.match(res.errors['children.0.birth'], /13–17/);
});

test('a child who turns 13 within two months passes as an exception for the manager', () => {
  const res = buildBooking(input({ children: [{ name: 'Іванко', birth: '2014-02-01' }] }), catalog, ctx);
  assert.equal(res.ok, true);
  assert.equal(res.booking.children[0].verdict, 'exception');
  assert.equal(res.booking.needsReview, true);
});

test('the number of children is limited to 1..maxChildren', () => {
  const kid = { name: 'Діма', birth: '2012-05-01' };
  assert.equal(buildBooking(input({ children: [] }), catalog, ctx).ok, false);
  assert.equal(buildBooking(input({ children: [kid, kid, kid, kid, kid] }), catalog, ctx).ok, false);
});

test('contact details are required and checked', () => {
  const res = buildBooking(input({ parent: { name: 'О', phone: '123', email: 'not-an-email' } }), catalog, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors['parent.name']);
  assert.ok(res.errors['parent.phone']);
  assert.ok(res.errors['parent.email']);
});

test('an unknown transfer city is rejected', () => {
  const res = buildBooking(input({ transferCity: 'Одеса' }), catalog, ctx);
  assert.equal(res.ok, false);
  assert.ok(res.errors.transferCity);
});
