const ext = (n: number) => ({
  src: `/images/gallery/exterior/${n}.webp`,
  thumb: `/images/gallery/exterior/thumbs/${n}.webp`,
});
const gal = (n: number) => ({
  src: `/images/gallery/${n}.webp`,
  thumb: `/images/gallery/thumbs/${n}.webp`,
});

// Homepage exterior grid: pool first, then the views the brief asks to feature
// (Podobuče and its beach from the air, terraces, garden, outdoor dining).
export const exteriorImages = [
  { ...ext(1), alt: 'Villa Dvori heated pool with sea view' },
  { ...gal(38), alt: 'Podobuče bay and beach from the air' },
  { ...ext(2), alt: 'Villa Dvori barbecue and outdoor dining area' },
  { ...ext(3), alt: 'Villa Dvori shaded terrace' },
  { ...gal(37), alt: 'Villa Dvori from the air' },
  { ...ext(4), alt: 'Villa Dvori stone house and Mediterranean garden' },
  { ...ext(5), alt: 'Villa Dvori outdoor dining table in the garden' },
];

export const interiorImages = Array.from({ length: 5 }, (_, i) => ({
  src: `/images/gallery/interior/${i + 1}.webp`,
  thumb: `/images/gallery/interior/thumbs/${i + 1}.webp`,
  alt: `Villa Dvori interior ${i + 1}`,
}));

export const allPhotos = [
  ...Array.from({ length: 40 }, (_, i) => ({
    src: `/images/gallery/${i + 1}.webp`,
    thumb: `/images/gallery/thumbs/${i + 1}.webp`,
    alt: `Villa Dvori photo ${i + 1}`,
  })),
];
