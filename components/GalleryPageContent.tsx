import Image from 'next/image';
import LanguageSuggest from '@/components/LanguageSuggest';
import ExteriorInteriorGalleries from '@/components/ExteriorInteriorGalleries';
import SpaceSection from '@/components/SpaceSection';
import GalleryGrid from '@/components/GalleryGrid';
import ContactSection from '@/components/ContactSection';
import { allPhotos } from '@/data/images';
import { withAlts } from '@/lib/photos';

interface Props {
  imgAlt: string;
  heading: string;
  subtitle: string;
  exteriorTitle: string;
  exteriorSubtitle: string;
  interiorTitle: string;
  interiorSubtitle: string;
  allPhotosTitle: string;
}

export default async function GalleryPageContent({
  imgAlt,
  heading,
  subtitle,
  exteriorTitle,
  exteriorSubtitle,
  interiorTitle,
  interiorSubtitle,
  allPhotosTitle,
}: Props) {
  const photos = await withAlts(allPhotos);
  return (
    <main style={{ paddingTop: 56 }}>
      <div style={{ position: 'relative', height: 320, overflow: 'hidden' }}>
        <Image
          src='/images/gallery/9.webp'
          alt={imgAlt}
          fill
          style={{ objectFit: 'cover', objectPosition: 'center 50%' }}
          priority
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0 1.5rem',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              color: '#fff',
              letterSpacing: '0.15em',
              margin: 0,
              fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
            }}
          >
            {heading}
          </h1>
          <div style={{ position: 'relative' }}>
            <p
              className='font-garamond'
              style={{
                color: 'rgba(255,255,255,0.85)',
                fontStyle: 'italic',
                fontSize: '1.2rem',
                margin: 0,
              }}
            >
              {subtitle}
            </p>
            <LanguageSuggest />
          </div>
        </div>
      </div>

      <ExteriorInteriorGalleries
        exteriorTitle={exteriorTitle}
        exteriorSubtitle={exteriorSubtitle}
        interiorTitle={interiorTitle}
        interiorSubtitle={interiorSubtitle}
      />

      <div className='pb-4'>
        <GalleryGrid images={photos} layout='grid' title={allPhotosTitle} />
      </div>

      <SpaceSection />

      <ContactSection />
    </main>
  );
}
