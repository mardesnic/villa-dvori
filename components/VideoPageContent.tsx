import { getTranslations } from 'next-intl/server';
import VideoSection from '@/components/VideoSection';
import ContactSection from '@/components/ContactSection';

interface Props {
  heading: string;
}

export default async function VideoPageContent({ heading }: Props) {
  const t = await getTranslations('pages.video');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Villa Dvori video tour',
    description: t('description'),
    thumbnailUrl: 'https://villadvori.com/videos/villa-dvori-poster.jpg',
    contentUrl: 'https://villadvori.com/videos/villa-dvori.mp4',
    uploadDate: '2026-05-23',
    duration: 'PT47S',
  };
  return (
    <main style={{ paddingTop: 56 }}>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <VideoSection heading={heading} headingAs='h1' />
      <ContactSection />
    </main>
  );
}
