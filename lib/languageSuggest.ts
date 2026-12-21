// One entry per locale in lib/locales.ts (tests/language.test.mjs checks this).
// Shown in the suggested language, so it reads naturally to the visitor.
export const SUGGEST_TEXT: Record<string, { text: string; close: string }> = {
  en: { text: 'This page is available in English', close: 'Close' },
  pl: { text: 'Ta strona jest dostępna po polsku', close: 'Zamknij' },
  cs: { text: 'Tato stránka je k dispozici v češtině', close: 'Zavřít' },
  hu: { text: 'Ez az oldal magyarul is elérhető', close: 'Bezárás' },
  de: { text: 'Diese Seite gibt es auch auf Deutsch', close: 'Schließen' },
  fr: { text: 'Cette page est disponible en français', close: 'Fermer' },
  it: { text: 'Questa pagina è disponibile in italiano', close: 'Chiudi' },
  sl: { text: 'Ta stran je na voljo v slovenščini', close: 'Zapri' },
  hr: { text: 'Ova stranica dostupna je na hrvatskom', close: 'Zatvori' },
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
