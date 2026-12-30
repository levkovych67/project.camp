// Чиста доменна логіка: вік, місця, гроші, календар.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ageOn,
  ageVerdict,
  seatsLeft,
  quote,
  shiftDays,
  monthGrid,
  shiftOnDay,
  monthsWithShifts,
  formatUAH,
  formatRange,
  normalizePhone,
} from '../src/entities/camp/logic.ts';

test('age is counted in full years on the day the shift starts', () => {
  assert.equal(ageOn('2014-01-05', '2027-01-04'), 12);
  assert.equal(ageOn('2014-01-04', '2027-01-04'), 13);
  assert.equal(ageOn('2013-06-30', '2027-01-04'), 13);
});

test('age verdict: inside the range is ok, far outside is no', () => {
  const ages = { min: 13, max: 17 };
  assert.equal(ageVerdict('2013-01-01', '2027-01-04', ages), 'ok');
  assert.equal(ageVerdict('2009-01-04', '2027-01-04', ages), 'no'); // уже 18
  assert.equal(ageVerdict('2016-01-01', '2027-01-04', ages), 'no'); // 11
});

test('age verdict: a child who turns the minimum age within two months is an exception for the manager', () => {
  const ages = { min: 13, max: 17 };
  assert.equal(ageVerdict('2014-02-20', '2027-01-04', ages), 'exception'); // 13 через півтора місяця
  assert.equal(ageVerdict('2014-06-20', '2027-01-04', ages), 'no'); // 13 лише влітку
});

test('seats left never go below zero', () => {
  assert.equal(seatsLeft(70, 12), 58);
  assert.equal(seatsLeft(36, 40), 0);
});

test('quote: site prices — 21 000 per child, 4 000 deposit per child, transfer both ways', () => {
  assert.deepEqual(quote({ price: 21000, deposit: 4000, children: 2, transferOneWay: 1300 }), {
    total: 42000,
    deposit: 8000,
    remainder: 34000,
    transfer: 5200,
    grand: 47200,
  });
  assert.deepEqual(quote({ price: 21000, deposit: 4000, children: 1 }), {
    total: 21000,
    deposit: 4000,
    remainder: 17000,
    transfer: 0,
    grand: 21000,
  });
});

test('shift length counts both the first and the last day', () => {
  assert.equal(shiftDays('2027-01-04', '2027-01-10'), 7);
  assert.equal(shiftDays('2027-03-29', '2027-04-04'), 7);
});

test('month grid starts on Monday and pads with nulls', () => {
  const jan = monthGrid(2027, 1); // 1 січня 2027 — пʼятниця
  assert.deepEqual(jan[0], [null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.equal(jan[1][0], '2027-01-04');
  assert.equal(jan.flat().filter(Boolean).length, 31);
  assert.ok(jan.every((week) => week.length === 7));
});

test('a day maps to the shift that covers it, other days to nothing', () => {
  const shifts = [
    { id: 'a', start: '2027-01-04', end: '2027-01-10' },
    { id: 'b', start: '2027-03-29', end: '2027-04-04' },
  ];
  assert.equal(shiftOnDay(shifts, '2027-01-04')?.id, 'a');
  assert.equal(shiftOnDay(shifts, '2027-01-10')?.id, 'a');
  assert.equal(shiftOnDay(shifts, '2027-04-02')?.id, 'b');
  assert.equal(shiftOnDay(shifts, '2027-01-11'), undefined);
});

test('calendar months cover both ends of a shift that crosses a month', () => {
  const shifts = [
    { id: 'b', start: '2027-03-29', end: '2027-04-04' },
    { id: 'a', start: '2027-01-04', end: '2027-01-10' },
  ];
  assert.deepEqual(monthsWithShifts(shifts), ['2027-01', '2027-03', '2027-04']);
});

test('money and dates read the way the old site writes them', () => {
  assert.equal(formatUAH(21000), '21\u00a0000\u00a0₴');
  assert.equal(formatUAH(600), '600\u00a0₴');
  assert.equal(formatRange('2027-01-04', '2027-01-10'), '4–10 січня 2027');
  assert.equal(formatRange('2027-03-29', '2027-04-04'), '29 березня – 4 квітня 2027');
});

test('phones are normalised to +380 or rejected', () => {
  assert.equal(normalizePhone('073 110 24 40'), '+380731102440');
  assert.equal(normalizePhone('+38 (073) 110-24-40'), '+380731102440');
  assert.equal(normalizePhone('380731102440'), '+380731102440');
  assert.equal(normalizePhone('12345'), null);
});
