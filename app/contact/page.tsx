import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import ContactPageContent from '@/components/ContactPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'contact', 'contact');
}

export default async function ContactPage() {
  setRequestLocale('en');
  const messages = await getMessages();
  const t = await getTranslations('pages.contact');

  return (
    <PageShell locale='en' messages={messages}>
      <ContactPageContent heading={t('heading')} subtitle={t('subtitle')} />
    </PageShell>
  );
}
