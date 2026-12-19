import GalleryGrid from '@/components/GalleryGrid';
import { exteriorImages, interiorImages } from '@/data/images';
import { withAlts } from '@/lib/photos';

interface Props {
  exteriorTitle: string;
  exteriorSubtitle: string;
  interiorTitle: string;
  interiorSubtitle: string;
}

export default async function ExteriorInteriorGalleries({
  exteriorTitle,
  exteriorSubtitle,
  interiorTitle,
  interiorSubtitle,
}: Props) {
  const [exterior, interior] = await Promise.all([
    withAlts(exteriorImages),
    withAlts(interiorImages),
  ]);
  return (
    <>
      <div className='py-4'>
        <GalleryGrid
          images={exterior}
          layout='exterior'
          title={exteriorTitle}
          subtitle={exteriorSubtitle}
        />
      </div>
      <div className='pb-4'>
        <GalleryGrid
          images={interior}
          layout='interior'
          title={interiorTitle}
          subtitle={interiorSubtitle}
        />
      </div>
    </>
  );
}
