'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
  type BookedRange,
  isBooked,
  isFreeWeek,
  isOffSeason,
  mergeRanges,
} from '@/lib/availability';
import { whatsAppHref } from './WhatsApp';

function buildCells(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  let offset = first.getDay() - 1;
  if (offset < 0) offset = 6;
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** Months from `today` to the first day that is in season and not booked. */
function firstFreeOffset(today: Date, ranges: BookedRange[], maxOffset: number): number {
  const last = new Date(today.getFullYear(), today.getMonth() + maxOffset + 1, 0);
  for (const d = new Date(today); d <= last; d.setDate(d.getDate() + 1)) {
    if (!isOffSeason(d) && !isBooked(d, ranges)) {
      return (d.getFullYear() - today.getFullYear()) * 12 + d.getMonth() - today.getMonth();
    }
  }
  return 0;
}

function MonthCalendar({
  year,
  month,
  booked,
  today,
  locale,
  dayNames,
  weekHref,
}: {
  year: number;
  month: number;
  booked: BookedRange[];
  today: Date;
  locale: string;
  dayNames: string[];
  weekHref: (
    saturday: Date
  ) => { href: string; label: string; iso: string } | null;
}) {
  const cells = buildCells(year, month);
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  })
    .format(new Date(year, month))
    .toUpperCase();

  return (
    <div>
      <p
        style={{
          textAlign: 'center',
          letterSpacing: '0.12em',
          fontSize: '0.8rem',
          fontWeight: 700,
          marginBottom: '2.5rem',
          color: '#555',
        }}
      >
        {monthLabel}
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 2,
        }}
      >
        {dayNames.map((d, i) => (
          <div
            key={i}
            style={{
              textAlign: 'center',
              fontSize: '0.65rem',
              color: i === 5 ? '#b08d6a' : '#aaa',
              fontWeight: 700,
              paddingBottom: 6,
            }}
          >
            {d}
          </div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={`e${i}`} />;
          const past = date < today;
          const offSeason = isOffSeason(date);
          const booked_ = !past && !offSeason && isBooked(date, booked);
          const isToday = date.toDateString() === today.toDateString();
          const isSat = date.getDay() === 6;
          const muted = past || offSeason;

          const week = isSat && !muted && !booked_ ? weekHref(date) : null;
          const Cell = week ? 'a' : 'div';

          return (
            <Cell
              key={i}
              {...(week && {
                href: week.href,
                target: '_blank',
                rel: 'noopener noreferrer',
                title: week.label,
                'aria-label': week.label,
                'data-week': week.iso,
              })}
              style={{
                display: 'block',
                cursor: week ? 'pointer' : 'default',
                textDecoration: booked_
                  ? 'line-through'
                  : week
                    ? 'underline'
                    : 'none',
                textAlign: 'center',
                padding: '6px 0',
                fontSize: '1.15rem',
                borderRadius: 3,
                background: 'transparent',
                color: muted
                  ? '#ccc'
                  : booked_
                    ? '#bbb'
                    : isSat
                      ? '#b08d6a'
                      : '#333',
                fontWeight: isToday ? 800 : 600,
                position: 'relative',
              }}
            >
              {date.getDate()}
              {isToday && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 1,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 3,
                    height: 3,
                    borderRadius: '50%',
                    background: '#555',
                    display: 'block',
                  }}
                />
              )}
            </Cell>
          );
        })}
      </div>
    </div>
  );
}

export default function AvailabilityCalendar({
  booked,
  generated,
}: {
  booked: BookedRange[];
  generated: string;
}) {
  const MAX_OFFSET = 23;
  const t = useTranslations('contact');
  const locale = useLocale();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const effectiveBooked = mergeRanges(booked);

  // A free Saturday links to WhatsApp with that week already in the message.
  const fullDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const weekHref = (saturday: Date) => {
    if (!isFreeWeek(saturday, booked, today)) return null;
    const end = new Date(saturday);
    end.setDate(end.getDate() + 7);
    const dates = { start: fullDate.format(saturday), end: fullDate.format(end) };
    return {
      href: whatsAppHref(t('whatsappWeek', dates)),
      label: `${dates.start} – ${dates.end}`,
      // Arrival date as YYYY-MM-DD for Analytics, the same in every language.
      iso: `${saturday.getFullYear()}-${String(saturday.getMonth() + 1).padStart(2, '0')}-${String(saturday.getDate()).padStart(2, '0')}`,
    };
  };

  // Open on the month of the first bookable day, not on months that are all
  // off-season or booked; earlier months are not shown.
  const [minOffset] = useState(() => firstFreeOffset(today, effectiveBooked, MAX_OFFSET));
  const [offset, setOffset] = useState(minOffset);

  // Mon 1 Jan 2024 is a Monday — use as anchor to get Mon–Sun short names
  const dayNames = Array.from(
    { length: 7 },
    (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'short' })
        .format(new Date(2024, 0, 1 + i))
        .replace(/\.$/, '') // remove trailing dot some locales add
  );

  const m1 = new Date(today.getFullYear(), today.getMonth() + offset);
  const m2 = new Date(today.getFullYear(), today.getMonth() + offset + 1);

  return (
    <div className='px-3 px-md-0'>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
        }}
      >
        <button
          onClick={() => setOffset(o => Math.max(minOffset, o - 1))}
          disabled={offset <= minOffset}
          aria-label='Previous month'
          style={{
            background: 'none',
            border: 'none',
            cursor: offset <= minOffset ? 'default' : 'pointer',
            fontSize: '2rem',
            fontWeight: 700,
            color: offset <= minOffset ? '#ccc' : '#555',
            padding: '0 8px',
            lineHeight: 1,
          }}
        >
          ‹
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: '0.75rem',
            color: '#aaa',
            textTransform: 'lowercase',
          }}
        >
          <span style={{ color: '#bbb', textDecoration: 'line-through' }}>
            {t('calendarBooked')}
          </span>
          <span style={{ color: '#333' }}>{t('calendarAvailable')}</span>
          <span style={{ color: '#b08d6a' }}>{t('calendarArrivalDay')}</span>
        </div>

        <button
          onClick={() => setOffset(o => Math.min(MAX_OFFSET, o + 1))}
          disabled={offset >= MAX_OFFSET}
          aria-label='Next month'
          style={{
            background: 'none',
            border: 'none',
            cursor: offset >= MAX_OFFSET ? 'default' : 'pointer',
            fontSize: '2rem',
            fontWeight: 700,
            color: offset >= MAX_OFFSET ? '#ccc' : '#555',
            padding: '0 8px',
            lineHeight: 1,
          }}
        >
          ›
        </button>
      </div>

      <div className='row g-4'>
        <div className='col-12 col-md-6'>
          <MonthCalendar
            year={m1.getFullYear()}
            month={m1.getMonth()}
            booked={effectiveBooked}
            today={today}
            locale={locale}
            dayNames={dayNames}
            weekHref={weekHref}
          />
        </div>
        <div className='col-12 col-md-6'>
          <MonthCalendar
            year={m2.getFullYear()}
            month={m2.getMonth()}
            booked={effectiveBooked}
            today={today}
            locale={locale}
            dayNames={dayNames}
            weekHref={weekHref}
          />
        </div>
      </div>

      <p
        style={{
          fontSize: '0.85rem',
          color: '#b08d6a',
          marginTop: '1.25rem',
          marginBottom: 0,
          textAlign: 'center',
        }}
      >
        {t('calendarHint')}
      </p>
      <p
        style={{
          fontSize: '0.72rem',
          color: '#bbb',
          marginTop: '1rem',
          textAlign: 'right',
        }}
      >
        {t('calendarUpdated')}{' '}
        {new Intl.DateTimeFormat(locale, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date(generated))}
      </p>
    </div>
  );
}
