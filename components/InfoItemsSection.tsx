import type { ReactNode } from 'react';

export type InfoItems = {
  heading: string;
  intro: string;
  items: { title: string; text: string }[];
};

interface Props extends InfoItems {
  background?: string;
  children?: ReactNode;
}

/** Centred heading and intro above a two-column list of short facts. */
export default function InfoItemsSection({
  heading,
  intro,
  items,
  background = '#f8f7f5',
  children,
}: Props) {
  return (
    <section style={{ background }}>
      <div className='container py-5'>
        <div className='row justify-content-center'>
          <div className='col-lg-7 text-center mb-5'>
            <h2
              className='mb-3'
              style={{
                fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)',
                letterSpacing: '0.08em',
              }}
            >
              {heading}
            </h2>
            <p className='mb-0' style={{ lineHeight: 1.9, color: '#444' }}>
              {intro}
            </p>
          </div>
        </div>
        <dl className='row gx-lg-5 gy-4 justify-content-center mb-0'>
          {items.map(({ title, text }) => (
            <div key={title} className='col-12 col-md-6 col-lg-5'>
              <dt style={{ fontWeight: 700, color: '#333' }}>{title}</dt>
              <dd style={{ margin: 0, color: '#555', lineHeight: 1.7 }}>
                {text}
              </dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}
