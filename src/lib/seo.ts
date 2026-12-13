import type { Metadata } from 'next';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://socialworkergarhwa.xpertbite.in'
).replace(/\/$/, '');

export const ORG_NAME = 'Social Worker Jankalyan Foundation Garhwa';
export const ORG_SHORT_NAME = 'SocialWorkerGarhwa';
export const ORG_TAGLINE = 'Food for Hunger • AnnSeva';

export const BASE_KEYWORDS: string[] = [
  'socialworkergarhwa',
  'Socialworkergarhwa.xpertbite.in',
  'Social Worker Jankalyan Foundation Garhwa',
  'Social worker jankalyan foundation',
  'Garhwa Ranka More',
  'Garhwa Ranka Mode',
  'Garhwa Jharkhand NGO',
  'food for hunger',
  'food for hunger Garhwa',
  'AnnSeva',
  'FeedOne India',
  'bhukho ko khana Garhwa',
  'garibon ki madad Garhwa',
  'food donation Garhwa Jharkhand',
  'charity foundation Garhwa',
  'surplus food sharing India',
  'NGO near Ranka More Garhwa',
  'donate meal online India',
  'volunteer in Garhwa',
  'Founder Anil Monitor',
  'Anil Kumar',
  'Anil Monitor',
];

export function buildPageMetadata({
  title,
  description,
  path,
  extraKeywords = [],
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  extraKeywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const canonicalUrl = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    keywords: [...BASE_KEYWORDS, ...extraKeywords],
    authors: [{ name: 'Anil Monitor' }, { name: 'Anil Kumar' }],
    creator: 'Anil Monitor',
    publisher: ORG_NAME,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        }
      : {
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
      url: canonicalUrl,
      siteName: `${ORG_NAME} (${ORG_SHORT_NAME})`,
      title,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
