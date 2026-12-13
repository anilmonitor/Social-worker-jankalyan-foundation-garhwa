import type { Metadata, Viewport } from 'next';
import {
  BASE_KEYWORDS,
  ORG_NAME,
  ORG_SHORT_NAME,
  SITE_URL,
} from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${ORG_NAME} | Food for Hunger — AnnSeva (${ORG_SHORT_NAME})`,
    template: `%s | ${ORG_NAME}`,
  },
  description:
    'Social Worker Jankalyan Foundation Garhwa (Ranka More, Jharkhand) — Food for Hunger & AnnSeva mission. Donate meals online, share surplus food, verify live expense proofs, or join as a volunteer.',
  keywords: BASE_KEYWORDS,
  authors: [{ name: 'Anil Monitor' }, { name: 'Anil Kumar' }],
  creator: 'Anil Monitor',
  publisher: ORG_NAME,
  category: 'Non-Profit & Charity',
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: `${ORG_NAME} (${ORG_SHORT_NAME})`,
    title: `${ORG_NAME} | Food for Hunger (AnnSeva)`,
    description:
      'Garhwa Ranka More se poore India tak — Food for Hunger, transparent meal donations, surplus food sharing, and verified photo proofs.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${ORG_NAME} | Food for Hunger (AnnSeva)`,
    description:
      'Garhwa Ranka More se poore India tak — Food for Hunger, transparent meal donations, surplus food sharing, and live proofs.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f97316',
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NGO',
  name: ORG_NAME,
  alternateName: ['socialworkergarhwa', 'AnnSeva', 'FeedOne India'],
  url: SITE_URL,
  slogan: 'If you cannot feed 100 people, feed one. Food for Hunger.',
  description:
    'Social Worker Jankalyan Foundation Garhwa (Ranka More, Garhwa, Jharkhand) — Food for Hunger, transparent donations, surplus food rescue, and community meal drives across India.',
  founder: {
    '@type': 'Person',
    name: 'Anil Kumar',
    alternateName: ['Anil Monitor', 'Founder Anil Monitor'],
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Ranka More, Garhwa',
    addressLocality: 'Garhwa',
    addressRegion: 'Jharkhand',
    addressCountry: 'IN',
  },
  areaServed: ['Garhwa', 'Ranka More', 'Jharkhand', 'India'],
  email: 'anilarangi6@gmail.com',
  sameAs: [SITE_URL],
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('annseva-theme');if(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){t='dark';}if(t!=='dark')t='light';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}
