// Indicative weekly price for the whole villa, from Sanda's price list for
// direct bookings. Update once a year when the new season's prices are set.
export const PRICE_YEAR = 2027;
export const PRICE_WEEK_MIN = 3150;
export const PRICE_WEEK_MAX = 4900;

export function priceValues(locale: string) {
  const eur = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
  return {
    year: String(PRICE_YEAR),
    min: eur.format(PRICE_WEEK_MIN),
    max: eur.format(PRICE_WEEK_MAX),
  };
}
