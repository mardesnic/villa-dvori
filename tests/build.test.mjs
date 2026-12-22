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

function jsonLdBlocks(html) {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    ),
  ].map(m => JSON.parse(m[1]));
}

test('home pages carry the VacationRental and FAQPage JSON-LD', () => {
  for (const locale of locales) {
    const blocks = jsonLdBlocks(read(outFile(locale, '')));
    const villa = blocks.find(b =>
      [].concat(b['@type']).includes('VacationRental')
    );
    assert.ok(villa, `${locale}: VacationRental JSON-LD missing`);
    assert.ok([].concat(villa['@type']).includes('LodgingBusiness'));
    assert.equal(villa.occupancy.maxValue, 12);
    assert.ok(villa.image.length >= 8, `${locale}: fewer than 8 images`);
    const faq = blocks.find(b => b['@type'] === 'FAQPage');
    assert.ok(faq, `${locale}: FAQPage JSON-LD missing`);
    assert.equal(faq.mainEntity.length, loadMessages(locale).faq.items.length);
    for (const q of faq.mainEntity) {
      assert.doesNotMatch(
        q.acceptedAnswer.text,
        /\{\w+\}/,
        `${locale}: unfilled placeholder`
      );
    }
  }
});

test('contact pages show the FAQ without repeating its JSON-LD', () => {
  for (const locale of locales) {
    const html = read(outFile(locale, 'contact'));
    const firstQ = loadMessages(locale).faq.items[0].q;
    assert.ok(decode(html).includes(firstQ), `${locale}: FAQ missing`);
    assert.ok(
      !jsonLdBlocks(html).some(b => b['@type'] === 'FAQPage'),
      `${locale}: FAQPage JSON-LD should only be on the homepage`
    );
  }
});

test('contact sections show free dates and the indicative price as text', () => {
  for (const locale of locales) {
    const html = decode(read(outFile(locale, 'contact')));
    // The filled-in price sentence, e.g. "2027: €3,150 – €4,900", is in the HTML.
    assert.match(
      html,
      /20\d\d[^<]{0,40}3[.,\s\u00a0\u202f]?150[^<]{0,10}–[^<]{0,10}4[.,\s\u00a0\u202f]?900/,
      `${locale}: price missing`
    );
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
      assert.doesNotMatch(
        html,
        /<iframe[^>]*google\.com/,
        `${locale}/${page}: Google map in static HTML`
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

test('video pages carry VideoObject JSON-LD with files that exist', () => {
  for (const locale of locales) {
    const video = jsonLdBlocks(read(outFile(locale, 'video'))).find(
      b => b['@type'] === 'VideoObject'
    );
    assert.ok(video, `${locale}: VideoObject JSON-LD missing`);
    for (const url of [video.contentUrl, video.thumbnailUrl])
      assert.ok(
        exists(`out${new URL(url).pathname}`),
        `${locale}: ${url} not in out/`
      );
    assert.match(video.uploadDate, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('location pages show how to get here and what is nearby', () => {
  for (const locale of locales) {
    const html = decode(read(outFile(locale, 'location')));
    const { gettingThere, nearby } = loadMessages(locale).location;
    for (const item of [...gettingThere.items, ...nearby.items])
      assert.ok(html.includes(item.text), `${locale}: "${item.title}" missing`);
  }
});

test('photo pages describe every photo in the page language', () => {
  for (const loc of locales) {
    const html = decode(read(outFile(loc, 'photo')));
    const photos = loadMessages(loc).photos;
    for (const [key, text] of Object.entries(photos)) {
      if (key.startsWith('p')) {
        assert.ok(html.includes(`alt="${text}"`), `${loc} photo ${key} alt`);
        assert.ok(
          html.includes(`title="${text}"`),
          `${loc} photo ${key} title`
        );
      }
    }
  }
});

test('internal links point to built files and English links have no /en/ prefix', () => {
  for (const loc of locales) {
    for (const page of pages) {
      const file = outFile(loc, page);
      const html = read(file);
      for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
        assert.ok(!/^\/en(\/|$)/.test(url), `${file}: ${url} has /en/`);
        const target = decodeURI(url).endsWith('/')
          ? `out${decodeURI(url)}index.html`
          : `out${decodeURI(url)}`;
        assert.ok(exists(target), `${file}: ${url} is missing`);
      }
    }
  }
});

test('guide pages show every section and link back to the location page', () => {
  for (const locale of locales) {
    const html = decode(read(outFile(locale, 'guide')));
    const { guide, location } = loadMessages(locale);
    for (const { heading, items } of guide.sections) {
      assert.ok(html.includes(heading), `${locale}: "${heading}" missing`);
      for (const item of items)
        assert.ok(
          html.includes(item.text),
          `${locale}: "${item.title}" missing`
        );
    }
    assert.ok(
      html.includes(guide.locationLink),
      `${locale}: location link missing`
    );
    const loc = decode(read(outFile(locale, 'location')));
    assert.ok(
      loc.includes(location.guideLink),
      `${locale}: guide link missing on location page`
    );
  }
});

test('privacy pages show every section and are linked from the footer', () => {
  for (const locale of locales) {
    const html = decode(read(outFile(locale, 'privacy')));
    for (const { heading, text } of Object.values(
      loadMessages(locale).privacy.sections
    )) {
      assert.ok(html.includes(heading), `${locale}: "${heading}" missing`);
      for (const p of text)
        assert.ok(html.includes(p), `${locale}: "${heading}" text missing`);
    }
    const prefix = locale === 'en' ? '' : `/${locale}`;
    assert.ok(
      read(outFile(locale, '')).includes(`href="${prefix}/privacy/"`),
      `${locale}: footer link missing`
    );
  }
});
