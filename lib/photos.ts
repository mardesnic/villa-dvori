import { getTranslations } from 'next-intl/server';
import type { Photo } from '@/data/images';

/** Adds the localized alt text to each photo (server components only). */
export async function withAlts(photos: Photo[]) {
  const t = await getTranslations('photos');
  return photos.map(({ src, thumb, key }) => ({ src, thumb, alt: t(key) }));
}
