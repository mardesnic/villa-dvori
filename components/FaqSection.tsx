import { getLocale, getTranslations } from 'next-intl/server';
import { priceValues } from '@/lib/pricing';

type FaqItem = { q: string; a: string };

function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
}

/**
 * `structuredData` adds the FAQPage JSON-LD. Google wants the same questions
 * marked up on one page only, so only the homepage sets it.
 */
export default async function FaqSection({
  structuredData = false,
}: {
  structuredData?: boolean;
}) {
  const t = await getTranslations('faq');
  const locale = await getLocale();
  const values = priceValues(locale);
  const items = (t.raw('items') as FaqItem[]).map(({ q, a }) => ({
    q,
    a: fill(a, values),
  }));

  // FAQPage structured data mirrors the visible questions and answers.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <section id='faq' style={{ background: '#fff' }}>
      {structuredData && (
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <div className='container py-5'>
        <p className='section-label text-center mb-2'>{t('label')}</p>
        <h2
          className='text-center mb-4'
          style={{
            fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
            letterSpacing: '0.05em',
          }}
        >
          {t('heading')}
        </h2>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {items.map(({ q, a }, i) => (
            <details
              key={i}
              className='faq-item'
              style={{ borderBottom: '1px solid #ddd', padding: '0.9rem 0' }}
            >
              <summary
                style={{ cursor: 'pointer', fontWeight: 600, color: '#333' }}
              >
                {q}
              </summary>
              <p
                className='mb-0 mt-2'
                style={{ lineHeight: 1.8, color: '#444' }}
              >
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
