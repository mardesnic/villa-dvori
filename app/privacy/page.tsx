import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import PrivacyPageContent from '@/components/PrivacyPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'privacy', 'privacy');
}

export default async function PrivacyPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.privacy');

  return (
    <PageShell locale='en' messages={messages}>
      <PrivacyPageContent
        imgAlt={t('imgAlt')}
        heading={t('heading')}
        subtitle={t('subtitle')}
      />
    </PageShell>
  );
}
