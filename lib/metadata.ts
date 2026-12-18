import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export const SITE_URL = 'https://villadvori.com';

// Search Console ownership (HTML tag method, property https://villadvori.com/).
// Keep it: removing the tag un-verifies the site.
export const GOOGLE_SITE_VERIFICATION =
  'ZG0lCbfvj7Gog4zjPNiBUWlkeP_TGwYETH0cMUiLe_0';

const OG_LOCALES: Record<string, string> = {
  en: 'en_GB',
  hr: 'hr_HR',
  pl: 'pl_PL',
  fr: 'fr_FR',
  cs: 'cs_CZ',
  de: 'de_DE',
  sl: 'sl_SI',
  it: 'it_IT',
  hu: 'hu_HU',
};

/** URL of a page: English has no prefix, other locales live under /<locale>/. */
export function pageUrl(locale: string, path: string) {
  const prefix = locale === 'en' ? '' : `/${locale}`;
  return `${SITE_URL}${prefix}/${path ? `${path}/` : ''}`;
}

/**
 * Title, description, canonical and Open Graph tags of a page, read from
 * messages/<locale>.json under `pages.<namespace>`. Both app/[locale]/... and
 * the unprefixed English pages in app/... use it, so the two never drift.
 */
export async function pageMetadata(
  locale: string,
  namespace: string,
  path: string
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `pages.${namespace}` });
  const url = pageUrl(locale, path);
  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: url },
    verification: { google: GOOGLE_SITE_VERIFICATION },
    openGraph: {
      type: 'website',
      url,
      siteName: 'Villa Dvori',
      title: t('title'),
      description: t('description'),
      locale: OG_LOCALES[locale] ?? 'en_GB',
      images: [{ url: '/images/hero.webp', alt: 'Villa Dvori' }],
    },
  };
}
