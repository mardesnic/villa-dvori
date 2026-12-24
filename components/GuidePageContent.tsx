import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import LanguageSuggest from '@/components/LanguageSuggest';
import ContactSection from '@/components/ContactSection';
import InfoItemsSection, {
  type InfoItems,
} from '@/components/InfoItemsSection';

interface Props {
  imgAlt: string;
  heading: string;
  subtitle: string;
}

type Item = { title: string; text: string };
type Section = { heading: string; note?: string; items: Item[] };

/** Travel guide: driving to Pelješac, distances, when to come, beaches and tips. */
export default async function GuidePageContent({
  imgAlt,
  heading,
  subtitle,
}: Props) {
  const t = await getTranslations('guide');
  const sections = t.raw('sections') as Section[];

  return (
    <main style={{ paddingTop: 56 }}>
      <div style={{ position: 'relative', height: 320, overflow: 'hidden' }}>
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
              fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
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

      <section style={{ background: '#f8f7f5' }}>
        <div className='container py-5'>
          <div className='row justify-content-center'>
            <div className='col-lg-7 text-center'>
              <p className='mb-0' style={{ lineHeight: 1.9, color: '#444' }}>
                {t('intro')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: '#fff' }}>
        <div className='container py-5'>
          <div className='row gy-5 gx-lg-5 justify-content-center'>
            {sections.map(({ heading, note, items }) => (
              <div key={heading} className='col-12 col-lg-5'>
                <h2
                  className='mb-3'
                  style={{
                    fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)',
                    letterSpacing: '0.08em',
                  }}
                >
                  {heading}
                </h2>
                {note && (
                  <p style={{ color: '#777', fontSize: '0.9rem' }}>{note}</p>
                )}
                <dl className='mb-0'>
                  {items.map(({ title, text }) => (
                    <div key={title} className='mb-3'>
                      <dt style={{ fontWeight: 700, color: '#333' }}>
                        {title}
                      </dt>
                      <dd style={{ margin: 0, color: '#555', lineHeight: 1.7 }}>
                        {text}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className='text-center mt-4 mb-0'>
            <Link href='/location' style={{ color: '#555' }}>
              {t('locationLink')}
            </Link>
          </p>
        </div>
      </section>

      <InfoItemsSection {...(t.raw('season') as InfoItems)}>
        <p className='text-center mt-5 mb-0'>
          <Link href='/contact' style={{ color: '#555' }}>
            {t('seasonLink')}
          </Link>
        </p>
      </InfoItemsSection>

      <ContactSection />
    </main>
  );
}
