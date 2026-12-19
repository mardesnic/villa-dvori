// Booking rules shared by the calendar (client) and the free-dates text
// (rendered at build time), so the two can never disagree.

export type BookedRange = { start: string; end: string };

/** The villa is rented Saturday to Saturday, at least 7 nights. */
export const MIN_STAY = 7;

export function parseLocal(str: string): number {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

/**
 * Merge ranges whose gap is shorter than MIN_STAY days: those gaps can never
 * hold a valid booking, so they count as unavailable.
 */
export function mergeRanges(ranges: BookedRange[]): BookedRange[] {
  const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
  const out: BookedRange[] = [];
  for (const r of sorted) {
    if (!out.length) {
      out.push({ ...r });
      continue;
    }
    const last = out[out.length - 1];
    const gap = (parseLocal(r.start) - parseLocal(last.end)) / 86400000;
    if (gap < MIN_STAY) {
      if (r.end > last.end) last.end = r.end;
    } else out.push({ ...r });
  }
  return out;
}

/** Arrival and departure days stay free: only the nights in between are booked. */
export function isBooked(date: Date, ranges: BookedRange[]): boolean {
  const t = date.getTime();
  return ranges.some(r => t > parseLocal(r.start) && t < parseLocal(r.end));
}

/** The season is May to September; everything else is off-season. */
export function isOffSeason(date: Date): boolean {
  const m = date.getMonth();
  return m < 4 || m > 8;
}

/**
 * Free in-season periods from `today` to the end of the next season, each at
 * least MIN_STAY nights long. Dates are local midnight; `end` is the last
 * possible departure day.
 */
export function freePeriods(
  booked: BookedRange[],
  today: Date
): { start: Date; end: Date }[] {
  const ranges = mergeRanges(booked);
  const from = new Date(today);
  from.setHours(0, 0, 0, 0);
  // Cover the season in progress, or the next one if it has ended.
  const year =
    from.getMonth() > 8 ? from.getFullYear() + 1 : from.getFullYear();
  const periods: { start: Date; end: Date }[] = [];
  const seasonStart = new Date(year, 4, 1).getTime();
  const seasonEnd = new Date(year, 8, 30).getTime(); // last departure: 30 September
  let cursor = Math.max(seasonStart, from.getTime());
  for (const r of ranges) {
    const s = parseLocal(r.start);
    const e = parseLocal(r.end);
    if (e <= cursor || s >= seasonEnd) continue;
    if (s > cursor) periods.push({ start: new Date(cursor), end: new Date(s) });
    cursor = Math.max(cursor, e);
  }
  if (cursor < seasonEnd)
    periods.push({ start: new Date(cursor), end: new Date(seasonEnd) });
  // Arrivals and departures are on Saturdays: move each start forward and
  // each end back to a Saturday.
  return periods
    .map(p => {
      const start = new Date(p.start);
      start.setDate(start.getDate() + ((6 - start.getDay() + 7) % 7));
      const end = new Date(p.end);
      end.setDate(end.getDate() - ((end.getDay() + 1) % 7));
      return { start, end };
    })
    .filter(
      p =>
        Math.round((p.end.getTime() - p.start.getTime()) / 86400000) >= MIN_STAY
    );
}

/**
 * Whether a guest can book the week that starts on `saturday`: it must be a
 * Saturday from today on, the whole week in season (last departure 30
 * September) and no booking overlapping it. Matches what freePeriods lists.
 */
export function isFreeWeek(
  saturday: Date,
  ranges: BookedRange[],
  today: Date
): boolean {
  if (saturday.getDay() !== 6 || saturday < today || isOffSeason(saturday))
    return false;
  const end = new Date(saturday);
  end.setDate(end.getDate() + MIN_STAY);
  if (end > new Date(saturday.getFullYear(), 8, 30)) return false;
  const s = saturday.getTime();
  const e = end.getTime();
  return !mergeRanges(ranges).some(
    r => parseLocal(r.start) < e && parseLocal(r.end) > s
  );
}
