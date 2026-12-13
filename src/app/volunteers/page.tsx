import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import VolunteersClient from './VolunteersClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Join as Volunteer | Social Worker Jankalyan Foundation Garhwa',
  description:
    'Garhwa Ranka More aur poore India me Food for Hunger mission se judein. Surplus food rescue, meal distribution aur verification volunteer ban kar insaniyat ki seva karein.',
  path: '/volunteers',
  extraKeywords: [
    'volunteer Garhwa Ranka More',
    'social worker volunteer Jharkhand',
    'join food NGO Garhwa',
  ],
});

export default function VolunteersPage() {
  return <VolunteersClient />;
}
