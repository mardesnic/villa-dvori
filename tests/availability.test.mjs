import test from 'node:test';
import assert from 'node:assert/strict';
import { freePeriods, isFreeWeek } from '../lib/availability.ts';

const iso = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

test('free periods start and end on Saturdays and last at least 7 nights', () => {
  const booked = [
    { start: '2026-12-17', end: '2027-05-15' },
    { start: '2027-06-19', end: '2027-07-03' },
    { start: '2027-07-19', end: '2027-07-29' }, // Monday to Thursday
    { start: '2027-08-14', end: '2027-08-21' },
    { start: '2027-10-03', end: '2027-12-20' },
  ];
  const periods = freePeriods(booked, new Date(2026, 11, 19));
  assert.deepEqual(
    periods.map(p => `${iso(p.start)}/${iso(p.end)}`),
    [
      '2027-05-15/2027-06-19',
      '2027-07-03/2027-07-17',
      '2027-07-31/2027-08-14',
      '2027-08-21/2027-09-25',
    ]
  );
  for (const p of periods) {
    assert.equal(p.start.getDay(), 6);
    assert.equal(p.end.getDay(), 6);
  }
});

test('a gap shorter than a Saturday-to-Saturday week is dropped', () => {
  const booked = [
    { start: '2027-05-01', end: '2027-07-05' }, // Monday
    { start: '2027-07-14', end: '2027-10-01' }, // Wednesday
  ];
  assert.deepEqual(freePeriods(booked, new Date(2027, 0, 1)), []);
});

test('isFreeWeek agrees with the Saturday weeks in freePeriods', () => {
  const booked = [
    { start: '2026-12-17', end: '2027-05-15' },
    { start: '2027-06-19', end: '2027-07-03' },
    { start: '2027-07-19', end: '2027-07-29' },
    { start: '2027-08-14', end: '2027-08-21' },
    { start: '2027-10-03', end: '2027-12-20' },
  ];
  const today = new Date(2026, 11, 19);
  const periods = freePeriods(booked, today);
  for (
    let d = new Date(2027, 0, 2);
    d.getFullYear() === 2027;
    d.setDate(d.getDate() + 7)
  ) {
    const end = new Date(d);
    end.setDate(end.getDate() + 7);
    const inPeriod = periods.some(p => p.start <= d && end <= p.end);
    assert.equal(isFreeWeek(new Date(d), booked, today), inPeriod, iso(d));
  }
});
