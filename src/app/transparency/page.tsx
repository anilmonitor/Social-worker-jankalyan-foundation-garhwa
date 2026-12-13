import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import TransparencyClient from './TransparencyClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Transparency Dashboard & Photo Proofs | Live Audit Ledger',
  description:
    'Dekhein aapka har ek rupaya kahan aur kaise kharch hua. Social Worker Jankalyan Foundation Garhwa ka 100% open financial ledger, meal drives aur distribution photo proofs.',
  path: '/transparency',
  extraKeywords: [
    'transparent charity Garhwa',
    'NGO expense proof Garhwa Jharkhand',
    'live donation audit India',
  ],
});

export default function TransparencyPage() {
  return <TransparencyClient />;
}
