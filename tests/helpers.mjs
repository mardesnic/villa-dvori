import fs from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');
export const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
export const exists = rel => fs.existsSync(path.join(root, rel));

/** Locale codes declared in i18n/routing.ts (the source of truth for routes). */
export function routingLocales() {
  const src = read('i18n/routing.ts');
  const match = src.match(/locales:\s*\[([^\]]*)\]/);
  return [...match[1].matchAll(/'([a-z]{2})'/g)].map(m => m[1]);
}

/** Page folders under app/[locale] (e.g. "accommodation"), "" for the home page. */
export function localePages() {
  const dir = path.join(root, 'app/[locale]');
  const pages = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      d => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'page.tsx'))
    )
    .map(d => d.name);
  return ['', ...pages.sort()];
}

export function loadMessages(locale) {
  return JSON.parse(read(`messages/${locale}.json`));
}

/** Flattens nested messages into { 'a.b.c': value }; arrays are kept as leaves. */
export function flatten(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value))
      flatten(value, p, out);
    else out[p] = value;
  }
  return out;
}

export function pageUrl(locale, page) {
  const prefix = locale === 'en' ? '' : `/${locale}`;
  return `https://villadvori.com${prefix}/${page ? `${page}/` : ''}`;
}
