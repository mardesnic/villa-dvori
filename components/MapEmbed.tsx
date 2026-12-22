'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useConsentGranted } from './Analytics';

const EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d375604.40992908017!2d17.806227972055552!3d42.652677897418094!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x134a52c984316863%3A0xd2460ccf4935ea8e!2sVilla+Dvori!5e0!3m2!1sen!2shr!4v1502970605959';
const MAPS_URL = 'https://maps.google.com/?cid=15151812080760646286';

/**
 * Google map that contacts Google only after the visitor accepts cookies or
 * asks for the map. Until then a photo of the same height holds its place.
 */
export default function MapEmbed() {
  const t = useTranslations('location.map');
  const consent = useConsentGranted();
  const [requested, setRequested] = useState(false);

  if (consent || requested) {
    return (
      <iframe
        src={EMBED_URL}
        width='100%'
        height='380'
        style={{ border: 0, display: 'block' }}
        allowFullScreen
        loading='lazy'
        referrerPolicy='no-referrer-when-downgrade'
        title='Villa Dvori location map'
      />
    );
  }

  return (
    <div className='map-placeholder'>
      <Image
        src='/images/location/podobuce.webp'
        alt=''
        fill
        style={{ objectFit: 'cover' }}
      />
      <div className='map-placeholder__content'>
        <button
          type='button'
          className='btn-villa map-placeholder__show'
          onClick={() => setRequested(true)}
        >
          {t('show')}
        </button>
        <p className='map-placeholder__note'>{t('note')}</p>
        <a href={MAPS_URL} target='_blank' rel='noopener noreferrer'>
          {t('open')}
        </a>
      </div>
    </div>
  );
}
