import { ImageResponse } from 'next/og';

import { exampleSignal } from '@/lib/signal.mjs';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        padding: '74px 88px',
        color: '#faf9f7',
        background: '#090909',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 32,
          justifyContent: 'space-between',
          color: '#b2b1b3',
        }}
      >
        <span>{site.name}</span>
        <span>renanlido.me</span>
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 76,
          letterSpacing: -3,
          marginTop: 58,
        }}
      >
        PLCWare
        <span style={{ color: '#ff895b', margin: '0 24px' }}>×</span>
        Siemens TIA Portal
      </div>
      <div style={{ display: 'flex', marginTop: 80 }}>
        {Array.from(exampleSignal, (bit, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: 128,
            }}
          >
            <div
              style={{
                display: 'flex',
                height: 104,
                width: '100%',
                borderTop: bit === '1' ? '6px solid #ff895b' : 'none',
                borderBottom: bit === '0' ? '6px solid #ff895b' : 'none',
                borderLeft:
                  i > 0 && exampleSignal[i - 1] !== bit
                    ? '6px solid #ff895b'
                    : 'none',
              }}
            />
            <span
              style={{
                marginTop: 32,
                fontSize: 40,
                color: bit === '1' ? '#ff895b' : '#b2b1b3',
              }}
            >
              {bit}
            </span>
          </div>
        ))}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
