import type { MetadataRoute } from 'next';
import { siteDescription, siteTitle } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteTitle,
    short_name: 'QR Generator',
    description: siteDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1a1a1a',
    lang: 'ru',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}