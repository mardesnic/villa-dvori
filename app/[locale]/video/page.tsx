import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import VideoPageContent from '@/components/VideoPageContent';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, 'video', 'video');
}

export default async function VideoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.video');

  return <VideoPageContent heading={t('heading')} />;
}
