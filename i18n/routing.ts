import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'hr', 'pl', 'fr', 'cs', 'de', 'sl', 'it', 'hu'],
  defaultLocale: 'en',
  // English lives at / (app/<page>), so links must not add /en/.
  localePrefix: 'as-needed',
});
