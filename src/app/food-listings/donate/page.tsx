import type { Metadata } from 'next';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import FoodListingForm from '@/components/food/FoodListingForm';
import { buildPageMetadata } from '@/lib/seo';
import styles from '../food.module.css';

export const metadata: Metadata = buildPageMetadata({
  title: 'Share Surplus Food (Bacha Hua Khana Share Karein)',
  description:
    'Shaadi, party ya restaurant ka bacha hua taaza khana waste na hone dein. Social Worker Jankalyan Foundation Garhwa ke saath surplus food list karein aur zarooratmand tak pahunchayein.',
  path: '/food-listings/donate',
  extraKeywords: [
    'share surplus food Garhwa',
    'bacha hua khana donate karein',
    'zero food waste Garhwa Jharkhand',
  ],
});

export default function DonateFoodPage() {
  return (
    <main>
      <Navbar />
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroInner}>
            <span className={styles.heroBadge}>
              Zero Food Waste • Garhwa Ranka More &amp; India
            </span>
            <h1>Share Surplus Food</h1>
            <p>
              Khana waste na hone dein — aapki ek chhoti si koshish aaj raat kisi bhukhe ka
              pet bhar sakti hai. List fresh surplus meals for verified pickup.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className="container">
          <FoodListingForm />
        </div>
      </section>

      <Footer />
    </main>
  );
}
