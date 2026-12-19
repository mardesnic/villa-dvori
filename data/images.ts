const ext = (n: number) => ({
  src: `/images/gallery/exterior/${n}.webp`,
  thumb: `/images/gallery/exterior/thumbs/${n}.webp`,
});

// Alt text for /images/gallery/<n>.webp, written from the photos themselves.
export const galleryAlts: Record<number, string> = {
  1: 'Lounge chairs on a wooden deck in the shade of olive trees',
  2: 'Heated pool with a sea view, framed by olive trees',
  3: 'Stone barbecue and paved terrace under palm trees, with the sea behind',
  4: 'Breakfast table on a terrace under palm and olive trees, with a sea view',
  5: 'Stone house with white shutters and a Mediterranean garden',
  6: 'Wooden deck with lounge chairs above the pool and the sea',
  7: 'Outdoor lounge with sofas and armchairs on a wooden deck under olive trees',
  8: 'Lounge furniture on a wooden deck with a sea view',
  9: 'Sun loungers beside the pool in the garden',
  10: 'Garden dining table under palm trees beside the stone house',
  11: 'Agave and Mediterranean plants in the garden',
  12: 'Stone house wall and olive tree in the garden',
  13: 'Outdoor dining table set for a large group beside the stone house',
  14: 'Stone-paved terrace with a long dining table under palm trees',
  15: 'Bedroom with two beds, a wooden ceiling and a window onto the garden',
  16: 'Double bedroom with white walls and a patterned bedspread',
  17: 'Living room with a sofa, armchair and wooden-beamed ceiling',
  18: 'Sea view through Mediterranean greenery',
  19: 'Breakfast table on a stone terrace under palm trees',
  20: 'Stone house with garden steps and stone planters',
  21: 'Double bedroom with a blue throw and a window',
  22: 'Living room with a sofa, armchair and sideboard',
  23: 'Living room with a door open onto the garden terrace',
  24: 'Old stone steps in the garden',
  25: 'Pool with sun loungers and a view of the sea and mountains',
  26: 'Two-storey stone house among palm and olive trees',
  27: 'Small dining table by a stone wall under palm trees',
  28: 'Sun loungers on the pool terrace',
  29: 'Dining area and living room with a stone fireplace',
  30: 'Kitchen with a breakfast bar, oven and dining table',
  31: 'Armchair with a blanket beside an old stone wall',
  32: 'Table tennis table in the garden',
  33: 'Wooden deck lounge under olive trees at sunset',
  34: 'Stone houses and courtyard lit at dusk',
  35: 'Lit pool at dusk',
  36: 'Courtyard and stone houses at night',
  37: 'Villa Dvori from the air: stone houses with tiled roofs among palm trees',
  38: 'Podobuče village and its beach from the air',
  39: 'Sunset over the sea from the Pelješac coast',
  40: 'Villa Dvori ground floor plan',
};

const gal = (n: number) => ({
  src: `/images/gallery/${n}.webp`,
  thumb: `/images/gallery/thumbs/${n}.webp`,
  alt: galleryAlts[n],
});

// Homepage exterior grid: pool first, then the views the brief asks to feature
// (Podobuče and its beach from the air, terraces, garden, outdoor dining).
export const exteriorImages = [
  { ...ext(1), alt: 'Heated pool with a sea view, framed by olive trees' },
  gal(38),
  { ...ext(2), alt: 'Stone barbecue and outdoor dining table in the garden' },
  {
    ...ext(3),
    alt: 'Lounge chairs on a wooden deck in the shade of olive trees',
  },
  gal(37),
  {
    ...ext(4),
    alt: 'Stone house with white shutters and a Mediterranean garden',
  },
  {
    ...ext(5),
    alt: 'Stone-paved terrace with a long dining table under palm trees',
  },
];

const interiorAlts = [
  'Dining area and living room with a stone fireplace',
  'Living room with a sofa, armchair and wooden-beamed ceiling',
  'Bedroom with two beds, a wooden ceiling and a window onto the garden',
  'Open kitchen with a dining table',
  'Double bedroom with a wardrobe and a window onto a palm tree',
];

export const interiorImages = interiorAlts.map((alt, i) => ({
  src: `/images/gallery/interior/${i + 1}.webp`,
  thumb: `/images/gallery/interior/thumbs/${i + 1}.webp`,
  alt,
}));

export const allPhotos = Array.from({ length: 40 }, (_, i) => gal(i + 1));
