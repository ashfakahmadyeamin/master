import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Streecha Ukrainian Kitchen',
    short_name: 'Streecha',
    description: 'Ukrainian Soul, Cooked with Love',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8F2E4',
    theme_color: '#0B1F3B',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
