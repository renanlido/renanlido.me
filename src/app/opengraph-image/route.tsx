import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

import { site } from '@/lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const photo = await readFile(
    join(process.cwd(), 'public/renan-oliveira.jpeg'),
  );
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#090909',
        color: '#faf9f7',
        padding: '70px',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            display: 'flex',
            fontSize: 86,
            letterSpacing: -5,
            fontWeight: 700,
          }}
        >
          {site.name}
          <span style={{ color: '#ff723d' }}>.</span>
        </div>
        <div style={{ fontSize: 32, color: '#d3d2d1', marginTop: 16 }}>
          {site.jobTitle.pt}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          width: 390,
          height: 390,
          backgroundImage:
            'url(data:image/jpeg;base64,' + photo.toString('base64') + ')',
          backgroundSize: 'cover',
          borderRadius: 195,
        }}
      />
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          bottom: 60,
          left: 74,
          color: '#ff895b',
          fontSize: 26,
        }}
      >
        renanlido.me
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
