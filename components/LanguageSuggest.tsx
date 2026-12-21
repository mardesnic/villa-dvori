'use client';

import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';
import NextLink from 'next/link';
import { localePath, usePathname } from '@/i18n/navigation';
import { LOCALES } from '@/lib/locales';
import { SUGGEST_TEXT, suggestLocale } from '@/lib/languageSuggest';

const DISMISS_KEY = 'villadvori-lang-chosen';

// Set when the visitor closes the bar or picks a language in the menu,
// so a deliberate choice is never questioned again.
export function rememberLanguageChoice() {
  try {
    window.localStorage.setItem(DISMISS_KEY, '1');
  } catch {}
  memoryChosen = true;
  listeners.forEach(l => l());
}

let memoryChosen = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function chosen() {
  if (memoryChosen) return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

// Suggests the visitor's browser language; never redirects (Google and
// people who want English must be able to stay on the page they opened).
export default function LanguageSuggest() {
  const locale = useLocale();
  const pathname = usePathname();
  const target = useSyncExternalStore(
    subscribe,
    () => (chosen() ? null : suggestLocale(navigator.languages ?? [], locale)),
    () => null
  );
  if (!target) return null;

  const { text, close } = SUGGEST_TEXT[target];
  const flag = LOCALES.find(l => l.code === target)?.flag;

  return (
    <div className='lang-suggest' lang={target} role='region' aria-label={text}>
      <NextLink
        href={localePath(pathname, target)}
        className='lang-suggest__link'
        onClick={() => {
          window.gtag?.('event', 'language_suggest_click', {
            language: target,
          });
          rememberLanguageChoice();
        }}
      >
        {flag && <img src={flag} alt='' width={20} height={14} />}
        <span>{text} →</span>
      </NextLink>
      <button
        type='button'
        className='lang-suggest__close'
        aria-label={close}
        onClick={rememberLanguageChoice}
      >
        ×
      </button>
    </div>
  );
}
