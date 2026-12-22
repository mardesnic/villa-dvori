'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export const GA_MEASUREMENT_ID = 'G-8E0LXCYR05';
const CONSENT_KEY = 'villadvori-consent';

type Consent = 'granted' | 'denied';
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

// Only the live site reports to Google Analytics; localhost and previews stay quiet.
const isLiveSite = () =>
  window.location.hostname === 'villadvori.com' ||
  window.location.hostname === 'www.villadvori.com';

// Fallback when localStorage is blocked (private mode): the choice lasts for this visit.
let memoryConsent: Consent | null = null;

function readConsent(): Consent | null {
  if (memoryConsent) return memoryConsent;
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

// Small store for "is the banner open", read with useSyncExternalStore so the
// server render (no banner) and the first client render match.
let settingsOpen = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
// One accept covers statistics, advertising and the map (MapEmbed.tsx), as the
// banner text says.
const CONSENT_ALL = {
  analytics_storage: 'granted',
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
} as const;
const CONSENT_NONE = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

const bannerVisible = () => settingsOpen || readConsent() === null;

/** True once the visitor has accepted cookies; follows later changes of mind. */
export function useConsentGranted() {
  return useSyncExternalStore(
    subscribe,
    () => readConsent() === 'granted',
    () => false
  );
}

/**
 * Loads gtag.js only after the visitor accepts cookies. Nothing is requested
 * from Google before that, and a visitor who declines is not counted.
 */
function loadGoogleAnalytics() {
  if (!isLiveSite()) return;
  // Re-accepting after a decline in the same visit: turn reporting back on.
  (window as unknown as Record<string, unknown>)[
    `ga-disable-${GA_MEASUREMENT_ID}`
  ] = false;
  if (window.gtag) {
    window.gtag('consent', 'update', CONSENT_ALL);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object, not an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('consent', 'default', CONSENT_ALL);
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

/** Which contact channel a clicked link opens, if any. */
export function contactMethod(href: string): string | null {
  if (href.startsWith('https://wa.me/')) return 'whatsapp';
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('mailto:')) return 'email';
  if (/^https:\/\/(www\.)?airbnb\.[a-z.]+\//.test(href)) return 'airbnb';
  return null;
}

/** Opens the cookie banner again (footer link), so a visitor can change the choice. */
export function openCookieSettings() {
  settingsOpen = true;
  notify();
}

export default function Analytics() {
  const t = useTranslations('cookies');
  const tp = useTranslations('privacy');
  const showBanner = useSyncExternalStore(
    subscribe,
    bannerVisible,
    () => false
  );

  useEffect(() => {
    if (readConsent() === 'granted') loadGoogleAnalytics();

    // One listener for every contact link on the site (floating WhatsApp button,
    // contact page buttons, Airbnb link). gtag only exists after consent.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]');
      const method = link && contactMethod(link.getAttribute('href') ?? '');
      if (!method || !window.gtag) return;
      // Calendar links carry the requested week (data-week), sent as `week`.
      const week = link.getAttribute('data-week');
      window.gtag('event', 'contact_click', week ? { method, week } : { method });
    };
    document.addEventListener('click', onClick, true);

    return () => {
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  const choose = (consent: Consent) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, consent);
    } catch {
      memoryConsent = consent;
    }
    settingsOpen = false;
    notify();
    if (consent === 'granted') {
      loadGoogleAnalytics();
    } else if (window.gtag) {
      // Withdrawn after an earlier accept: stop all hits (not only cookies)
      // and drop Google cookies.
      (window as unknown as Record<string, unknown>)[
        `ga-disable-${GA_MEASUREMENT_ID}`
      ] = true;
      window.gtag('consent', 'update', CONSENT_NONE);
      document.cookie.split(';').forEach(c => {
        const name = c.split('=')[0].trim();
        if (name.startsWith('_ga') || name.startsWith('_gcl')) {
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${window.location.hostname.replace(/^www\./, '')}`;
          document.cookie = `${name}=; Max-Age=0; path=/`;
        }
      });
    }
  };

  if (!showBanner) return null;

  return (
    <div
      className='cookie-banner'
      role='dialog'
      aria-live='polite'
      aria-label={t('title')}
    >
      <p className='cookie-banner__text'>
        {t('text')}{' '}
        <Link href='/privacy' className='footer-link'>
          {tp('link')}
        </Link>
      </p>
      <div className='cookie-banner__actions'>
        <button
          type='button'
          className='cookie-banner__decline'
          onClick={() => choose('denied')}
        >
          {t('decline')}
        </button>
        <button
          type='button'
          className='btn-villa cookie-banner__accept'
          onClick={() => choose('granted')}
        >
          {t('accept')}
        </button>
      </div>
    </div>
  );
}
