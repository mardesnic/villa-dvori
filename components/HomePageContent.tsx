import Hero from '@/components/Hero';
import AccommodationSection from '@/components/AccommodationSection';
import ExteriorInteriorGalleries from '@/components/ExteriorInteriorGalleries';
import SpaceSection from '@/components/SpaceSection';
import LocationSection from '@/components/LocationSection';
import TeamSection from '@/components/TeamSection';
import ReviewsSection from '@/components/ReviewsSection';
import ContactSection from '@/components/ContactSection';
import FaqSection from '@/components/FaqSection';
import { PRICE_WEEK_MAX, PRICE_WEEK_MIN } from '@/lib/pricing';
import { Link } from '@/i18n/navigation';
import Button from '@/components/Button';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': ['LodgingBusiness', 'VacationRental'],
  '@id': 'https://villadvori.com/#villa',
  identifier: 'villa-dvori',
  name: 'Villa Dvori',
  description:
    'Private holiday villa in Podobuče, Pelješac, Croatia: three independent apartments, six bedrooms, a heated private pool, Mediterranean garden and sea views. Rented as a whole to one group of up to 12 guests.',
  url: 'https://villadvori.com',
  image: [
    'https://villadvori.com/images/hero.webp',
    ...[38, 37, 1, 2, 3, 4, 5, 6].map(n => `https://villadvori.com/images/gallery/${n}.webp`),
  ],
  priceRange: `€${PRICE_WEEK_MIN}–${PRICE_WEEK_MAX} per week`,
  telephone: '+385914714378',
  email: 'sanda.desnica@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Podobuče',
    addressRegion: 'Pelješac',
    addressCountry: 'HR',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 42.946739, longitude: 17.28394 },
  hasMap: 'https://maps.google.com/?cid=15151812080760646286',
  sameAs: [
    'https://maps.google.com/?cid=15151812080760646286',
    'https://www.airbnb.com/rooms/1560794423152204794',
  ],
  amenityFeature: [
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Heated swimming pool',
      value: true,
    },
    { '@type': 'LocationFeatureSpecification', name: 'WiFi', value: true },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Air conditioning',
      value: true,
    },
    { '@type': 'LocationFeatureSpecification', name: 'Barbecue', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Free parking on premises', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Beach access', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Washing machine', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Dishwasher', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Fireplace', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Outdoor shower', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Baby cot on request', value: true },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Table tennis',
      value: true,
    },
  ],
  numberOfRooms: 6,
  petsAllowed: true,
  checkinTime: '16:00',
  checkoutTime: '10:00',
  occupancy: { '@type': 'QuantitativeValue', maxValue: 12 },
  containsPlace: {
    '@type': 'Accommodation',
    additionalType: 'EntirePlace',
    numberOfBedrooms: 6,
    occupancy: { '@type': 'QuantitativeValue', value: 12 },
  },
  latitude: 42.946739,
  longitude: 17.28394,
};

interface Props {
  exteriorTitle: string;
  exteriorSubtitle: string;
  interiorTitle: string;
  interiorSubtitle: string;
  viewAllPhotos: string;
}

export default function HomePageContent({
  exteriorTitle,
  exteriorSubtitle,
  interiorTitle,
  interiorSubtitle,
  viewAllPhotos,
}: Props) {
  return (
    <main>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <AccommodationSection />
      <ExteriorInteriorGalleries
        exteriorTitle={exteriorTitle}
        exteriorSubtitle={exteriorSubtitle}
        interiorTitle={interiorTitle}
        interiorSubtitle={interiorSubtitle}
      />
      <div className='text-center pb-4 my-3'>
        <Button variant='outline' as={Link} href='/photo'>
          {viewAllPhotos}
        </Button>
      </div>
      <SpaceSection />
      <LocationSection />
      <TeamSection />
      <ReviewsSection preview />
      <FaqSection structuredData />
      <ContactSection />
    </main>
  );
}
