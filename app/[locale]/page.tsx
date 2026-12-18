import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import HomePageContent from '@/components/HomePageContent';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, 'home', '');
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.home');

  return (
    <HomePageContent
      exteriorTitle={t('exteriorTitle')}
      exteriorSubtitle={t('exteriorSubtitle')}
      interiorTitle={t('interiorTitle')}
      interiorSubtitle={t('interiorSubtitle')}
      viewAllPhotos={t('viewAllPhotos')}
    />
  );
}
