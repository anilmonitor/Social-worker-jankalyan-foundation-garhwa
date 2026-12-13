import type { Metadata } from 'next';
import { Suspense } from 'react';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import DonationForm from '@/components/donations/DonationForm';
import DonationFormWithParams from '@/components/donations/DonationFormWithParams';
import { buildPageMetadata } from '@/lib/seo';
import styles from './donate.module.css';
import { CheckCircle2, HeartHandshake, ReceiptText, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Donate Meals Online (Food for Hunger) | Safe Donation',
  description:
    '₹20 me 1 bhukhe ko garam khana. Support Social Worker Jankalyan Foundation Garhwa (Ranka More, Jharkhand) with 100% transparent meal donations and instant digital receipts.',
  path: '/donate',
  extraKeywords: [
    'donate food online Garhwa',
    'donate 20 rupees meal India',
    'bhukho ko khana daan karein',
  ],
});

export default function DonatePage() {
  return (
    <main>
      <Navbar />
      <section className={styles.header}>
        <div className="container">
          <span className={styles.badge}>
            Social Worker Jankalyan Foundation Garhwa • Food for Hunger
          </span>
          <h1>Support Our Hunger-Free Mission</h1>
          <p>
            Sirf ₹20 me 1 zarooratmand ko garam aur taaza bhojan. Instant digital receipt
            generated immediately — 100% direct meal impact.
          </p>
        </div>
      </section>

      <section className={styles.mainSection}>
        <div className="container">
          <div className={styles.donateGrid}>
            <div className={styles.trustSide}>
              <div className={styles.guideCard}>
                <h3>Aapka Yogdaan Kaise Madad Karta Hai</h3>
                <div className={styles.tierList}>
                  <div className={styles.tier}>
                    <strong>₹100</strong>
                    <span>5 warm Dal-Rice-Sabzi meals for daily wage workers</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹500</strong>
                    <span>25 meals near Ranka More Garhwa, hospitals &amp; shelters</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹1,000</strong>
                    <span>50 nutritious community thalis + clean drinking water</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹2,500</strong>
                    <span>125 meals or dry ration kits for needy families</span>
                  </div>
                </div>
              </div>

              <div className={styles.assuranceGrid}>
                <div className={styles.assuranceItem}>
                  <ShieldCheck size={22} color="var(--accent)" />
                  <div>
                    <h4>Zero Admin Deduction</h4>
                    <p>100% public funds go straight to food drives &amp; packaging.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <ReceiptText size={22} color="var(--primary-hover)" />
                  <div>
                    <h4>Instant Verifiable Receipt</h4>
                    <p>Turant PDF print karein ya WhatsApp par impact share karein.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <HeartHandshake size={22} color="#2563eb" />
                  <div>
                    <h4>Public Photo Audit</h4>
                    <p>Har drive ki photo proof Transparency Dashboard me live dikhti hai.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <CheckCircle2 size={22} color="#d97706" />
                  <div>
                    <h4>Garhwa &amp; Pan-India Seva</h4>
                    <p>Ranka More Garhwa se Delhi, Mumbai, Hyderabad tak active network.</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Suspense fallback={<DonationForm />}>
                <DonationFormWithParams />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
