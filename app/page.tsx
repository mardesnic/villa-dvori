import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import HomePageContent from '@/components/HomePageContent';
import PageShell from '@/components/PageShell';
import './globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'home', '');
}

export default async function RootPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.home');

  return (
    <PageShell locale='en' messages={messages}>
      <HomePageContent
        exteriorTitle={t('exteriorTitle')}
        exteriorSubtitle={t('exteriorSubtitle')}
        interiorTitle={t('interiorTitle')}
        interiorSubtitle={t('interiorSubtitle')}
        viewAllPhotos={t('viewAllPhotos')}
      />
    </PageShell>
  );
}
