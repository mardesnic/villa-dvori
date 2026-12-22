import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import LanguageSuggest from '@/components/LanguageSuggest';

interface Props {
  imgAlt: string;
  heading: string;
  subtitle: string;
}

type Section = { heading: string; text: string[] };

const SECTIONS = [
  'imprint',
  'controller',
  'google',
  'choice',
  'map',
  'inquiries',
  'technical',
  'rights',
] as const;

/**
 * Imprint, privacy and cookies. Keep it in step with what the site does: Analytics.tsx
 * (consent, cookies), the map in MapEmbed.tsx, and the Google signals
 * and data retention settings in Google Analytics.
 */
export default async function PrivacyPageContent({
  imgAlt,
  heading,
  subtitle,
}: Props) {
  const t = await getTranslations('privacy');
  const googleLinks = [
    {
      label: t('partnerLink'),
      href: 'https://policies.google.com/technologies/partner-sites',
    },
    { label: 'Google My Activity', href: 'https://myactivity.google.com/' },
    { label: 'Google My Ad Center', href: 'https://myadcenter.google.com/' },
  ];

  return (
    <main style={{ paddingTop: 56 }}>
      <div style={{ position: 'relative', height: 240, overflow: 'hidden' }}>
        <Image
          src='/images/location/podobuce.webp'
          alt={imgAlt}
          fill
          style={{ objectFit: 'cover', objectPosition: 'center 50%' }}
          priority
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0 1.5rem',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              color: '#fff',
              letterSpacing: '0.15em',
              margin: 0,
              fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
            }}
          >
            {heading}
          </h1>
          <div style={{ position: 'relative' }}>
            <p
              className='font-garamond'
              style={{
                color: 'rgba(255,255,255,0.85)',
                fontStyle: 'italic',
                fontSize: '1.2rem',
                margin: 0,
              }}
            >
              {subtitle}
            </p>
            <LanguageSuggest />
          </div>
        </div>
      </div>

      <section style={{ background: '#fff' }}>
        <div className='container py-5'>
          <div className='row justify-content-center'>
            <div
              className='col-lg-8'
              style={{ color: '#555', lineHeight: 1.8 }}
            >
              {SECTIONS.map(key => {
                const section = t.raw(`sections.${key}`) as Section;
                return (
                  <div key={key} className='mb-4'>
                    <h2
                      className='mb-2'
                      style={{ fontSize: '1.25rem', color: '#333' }}
                    >
                      {section.heading}
                    </h2>
                    {section.text.map(p => (
                      <p key={p} className='mb-2'>
                        {p}
                      </p>
                    ))}
                    {key === 'google' && (
                      <ul className='mb-0'>
                        {googleLinks.map(({ label, href }) => (
                          <li key={href}>
                            <a
                              href={href}
                              target='_blank'
                              rel='noopener noreferrer'
                              style={{ color: '#555' }}
                            >
                              {label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
              <p
                className='mb-0'
                style={{ fontSize: '0.85rem', color: '#777' }}
              >
                {t('updated')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
