'use client';

import { useLocale, useTranslations } from 'next-intl';
import { openCookieSettings } from './Analytics';
import { Link, usePathname, localePath } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { LOCALES } from '@/lib/locales';
import { rememberLanguageChoice } from './LanguageSuggest';

export default function Footer() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const tc = useTranslations('cookies');
  const tg = useTranslations('guide');
  const tp = useTranslations('privacy');

  const switchLocale = (next: string) => {
    rememberLanguageChoice();
    router.replace(localePath(pathname, next));
  };

  return (
    <footer style={{ background: '#e8e6e2', borderTop: '1px solid #d8d5cf' }}>
      <div className='container py-4'>
        <div
          className='d-flex flex-wrap justify-content-center'
          style={{ gap: '4px 2px' }}
        >
          {LOCALES.map(({ code, flag, label }) => {
            const active = code === locale;
            return (
              <button
                key={code}
                onClick={() => switchLocale(code)}
                title={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: active ? 'rgba(0,0,0,0.06)' : 'none',
                  border: 'none',
                  borderRadius: 4,
                  padding: '5px 6px',
                  cursor: active ? 'default' : 'pointer',
                }}
              >
                <img
                  src={flag}
                  alt={label}
                  width={18}
                  height={13}
                  style={{ display: 'block', opacity: active ? 1 : 0.6 }}
                />
              </button>
            );
          })}
        </div>
        <p
          className='text-center mb-0 mt-3'
          style={{ fontSize: '0.7rem', color: '#aaa', letterSpacing: '0.04em' }}
          suppressHydrationWarning
        >
          © {new Date().getFullYear()} Villa Dvori · Podobuče, Pelješac, Croatia
          {' · '}
          <Link href='/guide' className='footer-link'>
            {tg('footerLink')}
          </Link>
          {' · '}
          <Link href='/privacy' className='footer-link'>
            {tp('footerLink')}
          </Link>
          {' · '}
          <button
            type='button'
            className='footer-link'
            onClick={openCookieSettings}
          >
            {tc('settings')}
          </button>
        </p>
      </div>
    </footer>
  );
}
