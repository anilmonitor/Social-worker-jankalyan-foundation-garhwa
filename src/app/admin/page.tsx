import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import AdminClient from './AdminClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Admin Portal',
  description: 'Secure admin management portal for Social Worker Jankalyan Foundation Garhwa.',
  path: '/admin',
  noIndex: true,
});

export default function AdminPage() {
  return <AdminClient />;
}
