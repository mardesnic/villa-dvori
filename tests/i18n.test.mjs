// Static checks that keep the 9 language versions and the duplicated page trees in step.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  root,
  read,
  exists,
  routingLocales,
  localePages,
  loadMessages,
  flatten,
  pageUrl,
} from './helpers.mjs';

const locales = routingLocales();
const en = flatten(loadMessages('en'));

test('routing declares the expected locales with en as default', () => {
  assert.ok(locales.length >= 9, `found ${locales}`);
  assert.match(read('i18n/routing.ts'), /defaultLocale:\s*'en'/);
});

test('every routing locale has a messages file, and there are no extra ones', () => {
  const files = fs
    .readdirSync(path.join(root, 'messages'))
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''));
  assert.deepEqual([...files].sort(), [...locales].sort());
});

for (const locale of locales.filter(l => l !== 'en')) {
  test(`messages/${locale}.json has exactly the same keys as en.json`, () => {
    const other = flatten(loadMessages(locale));
    const missing = Object.keys(en).filter(k => !(k in other));
    const extra = Object.keys(other).filter(k => !(k in en));
    assert.deepEqual(missing, [], `missing in ${locale}`);
    assert.deepEqual(extra, [], `extra in ${locale}`);
  });

  test(`messages/${locale}.json has the same types, array lengths and no empty strings`, () => {
    const other = flatten(loadMessages(locale));
    for (const [key, value] of Object.entries(en)) {
      const v = other[key];
      if (v === undefined) continue; // reported by the key test
      assert.equal(
        Array.isArray(v),
        Array.isArray(value),
        `${locale}: ${key} type`
      );
      if (Array.isArray(value))
        assert.equal(v.length, value.length, `${locale}: ${key} length`);
      if (typeof v === 'string')
        assert.notEqual(v.trim(), '', `${locale}: ${key} is empty`);
    }
  });
}

test('lib/locales.ts lists every routing locale, each with an existing flag', () => {
  const src = read('lib/locales.ts');
  const entries = [
    ...src.matchAll(/code:\s*'([a-z]{2})',\s*flag:\s*'([^']+)'/g),
  ];
  assert.deepEqual(entries.map(m => m[1]).sort(), [...locales].sort());
  for (const [, code, flag] of entries) {
    assert.ok(exists(`public${flag}`), `flag for ${code} missing: ${flag}`);
  }
});

test('every app/[locale] page has an unprefixed English twin in app/', () => {
  for (const page of localePages()) {
    const twin = page ? `app/${page}/page.tsx` : 'app/page.tsx';
    assert.ok(exists(twin), `${twin} missing`);
  }
});

test('sitemap lists every locale x page with a full hreflang set', () => {
  const xml = read('public/sitemap.xml');
  const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
  const byLoc = new Map(
    blocks.map(b => [b.match(/<loc>([^<]+)<\/loc>/)[1], b])
  );
  for (const page of localePages()) {
    for (const locale of locales) {
      const loc = pageUrl(locale, page);
      const block = byLoc.get(loc);
      assert.ok(block, `sitemap missing ${loc}`);
      for (const alt of locales) {
        assert.ok(
          block.includes(`hreflang="${alt}" href="${pageUrl(alt, page)}"`),
          `${loc} lacks hreflang ${alt}`
        );
      }
      assert.ok(
        block.includes(`hreflang="x-default" href="${pageUrl('en', page)}"`),
        `${loc} lacks x-default`
      );
    }
  }
});

test('both page trees take metadata from messages via the shared helper', () => {
  // Hardcoded English metadata in app/<page>/page.tsx used to drift from en.json.
  const pages = loadMessages('en').pages;
  for (const page of localePages()) {
    const rootSrc = read(page ? `app/${page}/page.tsx` : 'app/page.tsx');
    const localeSrc = read(
      page ? `app/[locale]/${page}/page.tsx` : 'app/[locale]/page.tsx'
    );
    const rootCall = rootSrc.match(/pageMetadata\('en', '(\w+)', '([\w-]*)'\)/);
    const localeCall = localeSrc.match(
      /pageMetadata\(locale, '(\w+)', '([\w-]*)'\)/
    );
    assert.ok(
      rootCall,
      `app/${page ? page + '/' : ''}page.tsx does not call pageMetadata('en', ...)`
    );
    assert.ok(
      localeCall,
      `app/[locale]/${page ? page + '/' : ''}page.tsx does not call pageMetadata(locale, ...)`
    );
    assert.equal(rootCall[1], localeCall[1], `${page}: namespaces differ`);
    assert.equal(rootCall[2], page, `${page}: root path`);
    assert.equal(localeCall[2], page, `${page}: locale path`);
    assert.ok(
      pages[rootCall[1]]?.title && pages[rootCall[1]]?.description,
      `pages.${rootCall[1]} lacks title/description`
    );
    assert.doesNotMatch(
      rootSrc,
      /export const metadata/,
      `${page}: hardcoded metadata`
    );
  }
});

test('SEO titles and descriptions stay within search-result length', () => {
  for (const locale of locales) {
    for (const [ns, p] of Object.entries(loadMessages(locale).pages)) {
      if (!p.title) continue;
      assert.ok(
        p.title.length <= 75,
        `${locale} pages.${ns}.title is ${p.title.length} chars`
      );
      assert.ok(
        p.description.length <= 200,
        `${locale} pages.${ns}.description is ${p.description.length} chars`
      );
    }
  }
});

test('no Windows Zone.Identifier files are shipped in public/', () => {
  const found = [];
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.includes('Zone.Identifier'))
        found.push(path.relative(root, p));
    }
  };
  walk(path.join(root, 'public'));
  assert.deepEqual(found, []);
});

test('llms.txt links only to pages listed in the sitemap', () => {
  const llms = read('public/llms.txt');
  const sitemap = read('public/sitemap.xml');
  const links = [
    ...llms.matchAll(/\((https:\/\/villadvori\.com\/[^)]*)\)/g),
  ].map(m => m[1]);
  assert.ok(links.length > 0);
  for (const url of links)
    assert.ok(
      sitemap.includes(`<loc>${url}</loc>`),
      `${url} is not in the sitemap`
    );
});

test('sitemap image entries point to files in public/', () => {
  const urls = [
    ...read('public/sitemap.xml').matchAll(
      /<image:loc>https:\/\/villadvori\.com(\/[^<]+)<\/image:loc>/g
    ),
  ];
  assert.ok(urls.length > 0);
  for (const [, p] of urls) assert.ok(exists(`public${p}`), `${p} missing`);
});

test('every photo key in data/images.ts has a text in messages', () => {
  const src = read('data/images.ts');
  const keys = new Set(Object.keys(loadMessages('en').photos));
  for (const n of Array.from({ length: 40 }, (_, i) => `p${i + 1}`)) {
    assert.ok(keys.has(n), `photos.${n} missing`);
  }
  for (const [, key] of src.matchAll(/'((?:p|ext|int)\d+)'/g)) {
    assert.ok(keys.has(key), `photos.${key} missing`);
  }
});
