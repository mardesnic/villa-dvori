// Checks the static export in out/. Run after `npm run build` (see `npm run check`).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  read,
  exists,
  routingLocales,
  localePages,
  loadMessages,
  pageUrl,
} from './helpers.mjs';

const NAMESPACES = { '': 'home', photo: 'gallery' };
const locales = routingLocales();
const pages = localePages();

const decode = s =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const outFile = (locale, page) =>
  `out/${locale === 'en' ? '' : `${locale}/`}${page ? `${page}/` : ''}index.html`;

const meta = (html, attr, name) => {
  const tag = html.match(new RegExp(`<meta[^>]*${attr}="${name}"[^>]*>`));
  return tag && decode(tag[0].match(/content="([^"]*)"/)[1]);
};

/** Visible text only: no scripts, styles or tags. */
const visibleText = html =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ');

test('static export exists (run `npm run build` first)', () => {
  assert.ok(exists('out/index.html'), 'out/index.html missing');
});

const topLevelKeys = Object.keys(loadMessages('en')).join('|');
const rawKey = new RegExp(`\\b(?:${topLevelKeys})\\.[a-z][A-Za-z]+\\b`);

for (const locale of locales) {
  const messages = loadMessages(locale);
  for (const page of pages) {
    const file = outFile(locale, page);
    test(`${file}: lang, title, description, canonical, og tags, no raw keys`, () => {
      assert.ok(exists(file), `${file} missing`);
      const html = read(file);
      const ns = NAMESPACES[page] ?? page;
      const { title, description } = messages.pages[ns];

      assert.match(html, new RegExp(`<html[^>]*lang="${locale}"`), 'html lang');
      assert.equal(
        decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
        title,
        'title'
      );
      assert.equal(
        meta(html, 'name', 'description'),
        description,
        'description'
      );
      assert.match(
        html,
        new RegExp(`<link rel="canonical" href="${pageUrl(locale, page)}"`),
        'canonical'
      );
      assert.equal(meta(html, 'property', 'og:title'), title, 'og:title');
      assert.equal(
        meta(html, 'property', 'og:url'),
        pageUrl(locale, page),
        'og:url'
      );
      assert.ok(
        meta(html, 'property', 'og:image')?.startsWith(
          'https://villadvori.com/'
        ),
        'og:image'
      );
      assert.ok(
        meta(html, 'property', 'og:locale')?.startsWith(`${locale}_`),
        'og:locale'
      );

      const leaked = visibleText(html).match(rawKey);
      assert.equal(
        leaked,
        null,
        `untranslated message key in page: ${leaked?.[0]}`
      );
    });
  }
}

test('home pages carry the LodgingBusiness JSON-LD', () => {
  for (const locale of locales) {
    const html = read(outFile(locale, ''));
    const json = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    assert.ok(json, `${locale}: JSON-LD missing`);
    const data = JSON.parse(json[1]);
    assert.equal(data['@type'], 'LodgingBusiness');
    assert.equal(data.occupancy.maxValue, 12);
  }
});

test('contact pages link to WhatsApp, phone and e-mail', () => {
  for (const locale of locales) {
    const html = read(outFile(locale, 'contact'));
    assert.match(
      html,
      /href="https:\/\/wa\.me\/385914714378[^"]*"/,
      `${locale}: WhatsApp link`
    );
    assert.match(html, /href="tel:\+385914714378"/, `${locale}: phone link`);
    assert.match(
      html,
      /href="mailto:sanda\.desnica@gmail\.com"/,
      `${locale}: e-mail link`
    );
  }
});

test('nothing loads from Google before cookie consent', () => {
  for (const locale of locales) {
    for (const page of pages) {
      const html = read(outFile(locale, page));
      assert.doesNotMatch(
        html,
        /<script[^>]*googletagmanager\.com/,
        `${locale}/${page}: gtag in static HTML`
      );
    }
  }
});

test('footer offers cookie settings in every language', () => {
  for (const locale of locales) {
    const html = read(outFile(locale, ''));
    const { settings } = loadMessages(locale).cookies;
    assert.ok(
      decode(html).includes(settings),
      `${locale}: "${settings}" missing`
    );
  }
});

test('every page carries the Search Console verification tag', () => {
  for (const locale of locales) {
    for (const page of pages) {
      const html = read(outFile(locale, page));
      assert.match(
        html,
        /<meta name="google-site-verification" content="ZG0lCbfvj7Gog4zjPNiBUWlkeP_TGwYETH0cMUiLe_0"/,
        `${locale}/${page}`
      );
    }
  }
});
