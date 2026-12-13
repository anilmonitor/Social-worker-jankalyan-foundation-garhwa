import { ImageResponse } from 'next/og';

export const alt =
  'Social Worker Jankalyan Foundation Garhwa — Food for Hunger';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 55%, #fef3c7 100%)',
          color: '#0f172a',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            background: '#ffffff',
            border: '2px solid #fdba74',
            padding: '12px 24px',
            borderRadius: '999px',
            alignSelf: 'flex-start',
            fontSize: 22,
            fontWeight: 700,
            color: '#c2410c',
          }}
        >
          <span>Garhwa Ranka More • Food for Hunger • Zero-Waste Food Rescue</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>
            Social Worker Jankalyan Foundation Garhwa
          </div>
          <div style={{ fontSize: 30, color: '#475569', lineHeight: 1.4 }}>
            If you cannot feed 100 people, feed one. 100% transparent food donations,
            surplus meal rescue, and volunteer drives.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #fed7aa',
            paddingTop: '24px',
            fontSize: 24,
            fontWeight: 700,
            color: '#059669',
          }}
        >
          <span>socialworkergarhwa.xpertbite.in</span>
          <span style={{ color: '#ea580c' }}>Garhwa, Jharkhand • Pan-India Seva</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
