import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import GuidePageContent from '@/components/GuidePageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'guide', 'guide');
}

export default async function GuidePage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.guide');

  return (
    <PageShell locale='en' messages={messages}>
      <GuidePageContent
        imgAlt={t('imgAlt')}
        heading={t('heading')}
        subtitle={t('subtitle')}
      />
    </PageShell>
  );
}
