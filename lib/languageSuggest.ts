// One entry per locale in lib/locales.ts (tests/language.test.mjs checks this).
// Shown in the suggested language, so it reads naturally to the visitor.
export const SUGGEST_TEXT: Record<string, { text: string }> = {
  en: { text: 'View this page in English' },
  pl: { text: 'Zobacz stronę po polsku' },
  cs: { text: 'Zobrazit stránku v češtině' },
  hu: { text: 'Az oldal megtekintése magyarul' },
  de: { text: 'Seite auf Deutsch ansehen' },
  fr: { text: 'Voir la page en français' },
  it: { text: 'Vedi la pagina in italiano' },
  sl: { text: 'Oglejte si stran v slovenščini' },
  hr: { text: 'Pogledajte stranicu na hrvatskom' },
};

const CODES = Object.keys(SUGGEST_TEXT);

/**
 * The locale to suggest, or null. Only the visitor's first browser language
 * counts: someone with ['en-GB', 'pl'] chose English and is left alone.
 */
export function suggestLocale(
  browserLanguages: readonly string[],
  current: string
): string | null {
  const first = browserLanguages[0]?.toLowerCase().split('-')[0];
  if (!first || first === current || !CODES.includes(first)) return null;
  return first;
}
