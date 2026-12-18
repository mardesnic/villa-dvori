import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import AccommodationPageContent from '@/components/AccommodationPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'accommodation', 'accommodation');
}

export default async function AccommodationPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.accommodation');

  return (
    <PageShell locale='en' messages={messages}>
      <AccommodationPageContent
        imgAlt={t('imgAlt')}
        heading={t('heading')}
        subtitle={t('subtitle')}
      />
    </PageShell>
  );
}
