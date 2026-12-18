import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import ReviewsPageContent from '@/components/ReviewsPageContent';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, 'reviews', 'reviews');
}

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.reviews');

  return (
    <ReviewsPageContent
      imgAlt={t('imgAlt')}
      heading={t('heading')}
      subtitle={t('subtitle')}
    />
  );
}
