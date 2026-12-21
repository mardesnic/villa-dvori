import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

type Item = { title: string; text: string };

/** "Getting here" and "Nearby" lists on the location page. */
export default async function GettingThereSection() {
  const t = await getTranslations('location');
  const groups = (['gettingThere', 'nearby'] as const).map(key => ({
    key,
    heading: t(`${key}.heading`),
    items: t.raw(`${key}.items`) as Item[],
  }));

  return (
    <section style={{ background: '#fff' }}>
      <div className='container py-5'>
        <div className='row g-5 justify-content-center'>
          {groups.map(({ key, heading, items }) => (
            <div key={key} id={key} className='col-12 col-lg-5'>
              <h2
                className='mb-4'
                style={{
                  fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)',
                  letterSpacing: '0.08em',
                }}
              >
                {heading}
              </h2>
              <dl className='mb-0'>
                {items.map(({ title, text }) => (
                  <div key={title} className='mb-3'>
                    <dt style={{ fontWeight: 700, color: '#333' }}>{title}</dt>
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
          <Link href='/guide' style={{ color: '#555' }}>
            {t('guideLink')}
          </Link>
        </p>
      </div>
    </section>
  );
}
