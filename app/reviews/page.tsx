import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import ReviewsPageContent from '@/components/ReviewsPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'reviews', 'reviews');
}

export default async function ReviewsPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.reviews');

  return (
    <PageShell locale='en' messages={messages}>
      <ReviewsPageContent
        imgAlt={t('imgAlt')}
        heading={t('heading')}
        subtitle={t('subtitle')}
      />
    </PageShell>
  );
}
