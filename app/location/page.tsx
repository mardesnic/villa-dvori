import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { getMessages, setRequestLocale } from 'next-intl/server';
import LocationPageContent from '@/components/LocationPageContent';
import PageShell from '@/components/PageShell';
import '../globals.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('en', 'location', 'location');
}

export default async function LocationPage() {
  setRequestLocale('en');
  const messages = await getMessages();

  return (
    <PageShell locale='en' messages={messages}>
      <LocationPageContent
        imgAlt='Podobuče village on the Pelješac peninsula'
        heading='LOCATION'
        subtitle='Podobuče, Pelješac, Croatia'
      />
    </PageShell>
  );
}
