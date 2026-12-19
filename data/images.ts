// Every photo carries `key`, a message key in the `photos` namespace of
// messages/*.json. Its translation is the alt text, the hover title and the
// caption in the lightbox (see lib/photos.ts).

export interface Photo {
  src: string;
  thumb: string;
  key: string;
}

const ext = (n: number, key: string): Photo => ({
  src: `/images/gallery/exterior/${n}.webp`,
  thumb: `/images/gallery/exterior/thumbs/${n}.webp`,
  key,
});

const gal = (n: number): Photo => ({
  src: `/images/gallery/${n}.webp`,
  thumb: `/images/gallery/thumbs/${n}.webp`,
  key: `p${n}`,
});

// Homepage exterior grid: pool first, then the views the brief asks to feature
// (Podobuče and its beach from the air, terraces, garden, outdoor dining).
// The exterior crops reuse the text of the gallery photo they were cut from.
export const exteriorImages: Photo[] = [
  ext(1, 'p2'),
  gal(38),
  ext(2, 'ext2'),
  ext(3, 'p1'),
  gal(37),
  ext(4, 'p5'),
  ext(5, 'p14'),
];

export const interiorImages: Photo[] = [
  'p29',
  'p17',
  'p15',
  'int4',
  'int5',
].map((key, i) => ({
  src: `/images/gallery/interior/${i + 1}.webp`,
  thumb: `/images/gallery/interior/thumbs/${i + 1}.webp`,
  key,
}));

export const allPhotos: Photo[] = Array.from({ length: 40 }, (_, i) =>
  gal(i + 1)
);
