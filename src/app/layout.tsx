import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FeedOne India (AnnSeva) | Fighting Hunger Together',
  description:
    'Join FeedOne India (AnnSeva) to help feed the needy. 100% transparent donations, surplus food sharing, live distribution proof, and volunteer community across India.',
  keywords: [
    'food donation India',
    'charity India',
    'feed the needy',
    'AnnSeva',
    'surplus food sharing',
    'NGO food bank',
  ],
  authors: [{ name: 'FeedOne India Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f97316',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
