import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import FoodListingForm from '@/components/food/FoodListingForm';
import styles from '../food.module.css';

export const metadata = {
  title: 'Share Surplus Food | FeedOne India (AnnSeva)',
  description:
    'Submit your surplus food details so volunteers, shelters, or NGOs can collect and distribute it safely.',
};

export default function DonateFoodPage() {
  return (
    <main>
      <Navbar />
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroInner}>
            <span className={styles.heroBadge}>Zero Food Waste Mission</span>
            <h1>Share Surplus Food</h1>
            <p>
              Your small act of kindness can fill dozens of empty stomachs tonight. List
              fresh surplus meals for verified pickup.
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
