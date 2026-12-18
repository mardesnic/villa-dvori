import { getLocale, getTranslations } from 'next-intl/server';
import { freePeriods } from '@/lib/availability';
import { priceValues } from '@/lib/pricing';
import availabilityData from '@/data/availability.json';
import AvailabilityCalendarClient from './AvailabilityCalendarClient';
import Button from '@/components/Button';
import { WhatsAppIcon, whatsAppHref } from '@/components/WhatsApp';

export default async function ContactSection() {
  const t = await getTranslations('contact');
  const rules = t.raw('rules') as string[];
  const locale = await getLocale();

  // Free dates as plain text, worked out at build time from the same data and
  // rules as the calendar, so search engines and AI assistants can read them.
  const today = new Date();
  const free = freePeriods(availabilityData.booked, today);
  const seasonYear =
    today.getMonth() > 8 ? today.getFullYear() + 1 : today.getFullYear();
  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  });
  const freeText = free.length
    ? t('freeDates', {
        year: String(seasonYear),
        dates: free
          .map(p => `${dayMonth.format(p.start)} – ${dayMonth.format(p.end)}`)
          .join(', '),
      })
    : t('noFreeDates', { year: String(seasonYear) });

  return (
    <section id='contact'>
      <div style={{ background: '#e8e6e2' }}>
        <div className='container py-5 pb-4'>
          <div className='row justify-content-center'>
            <div className='col-lg-6 text-center'>
              <p className='section-label mb-2'>{t('label')}</p>
              <h2
                className='mb-1'
                style={{
                  fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
                  letterSpacing: '0.05em',
                }}
              >
                {t('heading')}
              </h2>
              <p
                className='font-garamond mb-4'
                style={{
                  fontStyle: 'italic',
                  fontSize: '1.15rem',
                  color: '#555',
                }}
              >
                {t('subtitle')}
              </p>
              <div className='d-flex flex-column flex-sm-row flex-sm-wrap justify-content-center gap-3'>
                <Button
                  variant='solid'
                  as='a'
                  href='mailto:sanda.desnica@gmail.com'
                >
                  sanda.desnica@gmail.com
                </Button>
                <Button variant='solid' as='a' href='tel:+385914714378'>
                  +385 91 471 4378
                </Button>
                <Button
                  variant='solid'
                  as='a'
                  href={whatsAppHref(t('whatsappMessage'))}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='btn-villa btn-villa--solid d-inline-flex align-items-center justify-content-center gap-2'
                >
                  <WhatsAppIcon size={14} />
                  WhatsApp
                </Button>
              </div>
              <p
                className='mt-4 mb-0'
                style={{ fontSize: '0.8rem', color: '#888' }}
              >
                {t('airbnbText')}{' '}
                <a
                  href='https://www.airbnb.com/rooms/1560794423152204794'
                  target='_blank'
                  rel='noopener noreferrer'
                  style={{ color: '#888', textDecoration: 'underline' }}
                >
                  Airbnb
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: '#fff' }}>
        <div className='container py-5'>
          <p className='section-label text-center mb-4'>
            {t('availabilityLabel')}
          </p>
          <div className='row justify-content-center'>
            <div className='col-12 col-lg-10'>
              <AvailabilityCalendarClient
                booked={availabilityData.booked}
                generated={availabilityData.generated}
              />
              <p
                className='text-center mt-4 mb-2'
                style={{ fontSize: '0.9rem', color: '#555', lineHeight: 1.7 }}
              >
                {freeText}
              </p>
              <p
                className='text-center mb-0'
                style={{ fontSize: '0.9rem', color: '#555', lineHeight: 1.7 }}
              >
                {t('price', priceValues(locale))}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: '#e8e6e2' }}>
        <div className='container py-5'>
          <div className='row justify-content-center'>
            <div className='col-12 col-lg-8 mx-auto'>
              <p className='section-label text-center mb-4'>
                {t('rulesLabel')}
              </p>
              <div className='row gy-3'>
                {rules.map((rule, i) => (
                  <div key={i} className='col-md-6'>
                    <div className='d-flex gap-3 align-items-center'>
                      <span
                        style={{
                          flexShrink: 0,
                          width: 28,
                          height: 28,
                          border: '1px solid #999',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          color: '#666',
                        }}
                      >
                        {i + 1}
                      </span>
                      <p className='mb-0 small' style={{ lineHeight: 1.6 }}>
                        {rule}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
