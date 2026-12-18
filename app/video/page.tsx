import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import VideoPageContent from '@/components/VideoPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'video', 'video');
}

export default async function VideoPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.video');

  return (
    <PageShell locale='en' messages={messages}>
      <VideoPageContent heading={t('heading')} />
    </PageShell>
  );
}
