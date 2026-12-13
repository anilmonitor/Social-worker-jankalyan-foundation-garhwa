import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import FoodListingsClient from './FoodListingsClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Find Food Near You (Garhwa Ranka More & India) | Food for Hunger',
  description:
    'Garhwa Ranka More aur India ke alag-alag cities me verified surplus food pickups dekhein. NGOs, volunteers aur zarooratmand log turant fresh meal pickup arrange kar sakte hain.',
  path: '/food-listings',
  extraKeywords: [
    'find free food Garhwa Ranka More',
    'verified food pickup near me',
    'bhukhe ko khana Garhwa',
  ],
});

export default function FoodListingsPage() {
  return <FoodListingsClient />;
}
