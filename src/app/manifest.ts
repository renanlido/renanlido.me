import type { MetadataRoute } from 'next';

import { site } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Renan Oliveira — renanlido.me',
    short_name: 'renanlido.me',
    description: `${site.jobTitle}. Automação industrial com IA. Criador do PLCWare.`,
    start_url: '/',
    display: 'browser',
    background_color: '#090909',
    theme_color: '#090909',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
