import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestLocale, SUGGEST_TEXT } from '../lib/languageSuggest.ts';
import { LOCALES } from '../lib/locales.ts';

test('suggests the first browser language when the site has it', () => {
  assert.equal(suggestLocale(['pl-PL', 'pl', 'en'], 'en'), 'pl');
  assert.equal(suggestLocale(['fr-BE', 'nl'], 'en'), 'fr');
  assert.equal(suggestLocale(['de'], 'hr'), 'de');
  assert.equal(suggestLocale(['en-US'], 'pl'), 'en');
});

test('stays quiet when the page already matches or the language is missing', () => {
  assert.equal(suggestLocale(['pl-PL'], 'pl'), null);
  assert.equal(suggestLocale(['en-GB', 'pl'], 'en'), null);
  assert.equal(suggestLocale(['nl-BE', 'fr'], 'en'), null);
  assert.equal(suggestLocale(['sv-SE'], 'en'), null);
  assert.equal(suggestLocale([], 'en'), null);
});

test('every locale has a suggestion text', () => {
  for (const { code } of LOCALES) {
    assert.ok(SUGGEST_TEXT[code]?.text, code);
    assert.ok(SUGGEST_TEXT[code]?.close, code);
  }
});

test('no suggestion text for a locale the site does not have', () => {
  const codes = LOCALES.map(l => l.code).sort();
  assert.deepEqual(Object.keys(SUGGEST_TEXT).sort(), codes);
});
