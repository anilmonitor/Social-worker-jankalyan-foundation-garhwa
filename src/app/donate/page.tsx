import { Suspense } from 'react';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import DonationForm from '@/components/donations/DonationForm';
import DonationFormWithParams from '@/components/donations/DonationFormWithParams';
import styles from './donate.module.css';
import { CheckCircle2, HeartHandshake, ReceiptText, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Safe Donation | FeedOne India (AnnSeva)',
  description:
    'Contribute to help feed the hungry. 100% of your donation goes directly to food procurement and meal distribution.',
};

export default function DonatePage() {
  return (
    <main>
      <Navbar />
      <section className={styles.header}>
        <div className="container">
          <span className={styles.badge}>AnnSeva Direct Aid</span>
          <h1>Support Our Hunger-Free Mission</h1>
          <p>
            Every ₹20 sponsors one fresh, nutritious meal. Instant digital receipt
            generated immediately upon contribution.
          </p>
        </div>
      </section>

      <section className={styles.mainSection}>
        <div className="container">
          <div className={styles.donateGrid}>
            <div className={styles.trustSide}>
              <div className={styles.guideCard}>
                <h3>How Your Contribution Helps</h3>
                <div className={styles.tierList}>
                  <div className={styles.tier}>
                    <strong>₹100</strong>
                    <span>5 warm Dal-Rice-Sabzi meals for daily wage workers</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹500</strong>
                    <span>25 meals distributed outside city hospitals &amp; shelters</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹1,000</strong>
                    <span>50 nutritious community thalis + clean drinking water</span>
                  </div>
                  <div className={styles.tier}>
                    <strong>₹2,500</strong>
                    <span>125 meals or dry ration kits for vulnerable families</span>
                  </div>
                </div>
              </div>

              <div className={styles.assuranceGrid}>
                <div className={styles.assuranceItem}>
                  <ShieldCheck size={22} color="var(--accent)" />
                  <div>
                    <h4>Zero Admin Deduction</h4>
                    <p>100% of public funds go straight to food drives &amp; packaging.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <ReceiptText size={22} color="var(--primary-hover)" />
                  <div>
                    <h4>Instant Verifiable Receipt</h4>
                    <p>Print, download PDF, or share your verified impact card.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <HeartHandshake size={22} color="#2563eb" />
                  <div>
                    <h4>Public Photo Audit</h4>
                    <p>See every distribution drive logged in our Transparency Dashboard.</p>
                  </div>
                </div>
                <div className={styles.assuranceItem}>
                  <CheckCircle2 size={22} color="#d97706" />
                  <div>
                    <h4>Community Verified</h4>
                    <p>Active drives monitored across Mumbai, Delhi, Hyderabad &amp; more.</p>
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
