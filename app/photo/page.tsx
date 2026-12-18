import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import GalleryPageContent from '@/components/GalleryPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'gallery', 'photo');
}

export default async function GalleryPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.gallery');

  return (
    <PageShell locale='en' messages={messages}>
      <GalleryPageContent
        imgAlt={t('imgAlt')}
        heading={t('heading')}
        subtitle={t('subtitle')}
        exteriorTitle={t('exteriorTitle')}
        exteriorSubtitle={t('exteriorSubtitle')}
        interiorTitle={t('interiorTitle')}
        interiorSubtitle={t('interiorSubtitle')}
        allPhotosTitle={t('allPhotosTitle')}
      />
    </PageShell>
  );
}
