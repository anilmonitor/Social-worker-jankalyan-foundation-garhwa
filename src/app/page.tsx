import type { Metadata } from 'next';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import Hero from '@/components/home/Hero';
import HowItWorks from '@/components/home/HowItWorks';
import DonationForm from '@/components/donations/DonationForm';
import TransparencyPreview from '@/components/home/TransparencyPreview';
import ImpactMap from '@/components/home/ImpactMap';
import TopDonors from '@/components/home/TopDonors';
import { buildPageMetadata } from '@/lib/seo';
import styles from './page.module.css';
import { Camera, FileText, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Social Worker Jankalyan Foundation Garhwa | Food for Hunger — AnnSeva',
  description:
    'Garhwa Ranka More se poore Bharat tak — Food for Hunger mission by Social Worker Jankalyan Foundation Garhwa. Donate meals online, share surplus food, aur har rupee ka live photo proof dekhein.',
  path: '/',
  extraKeywords: [
    'Garhwa Ranka More food charity',
    'bhookh mitao Garhwa',
    'Social Worker Jankalyan Foundation Garhwa official website',
  ],
});

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <HowItWorks />

      <section className="section" id="donate">
        <div className="container">
          <div className={styles.gridTwoCols}>
            <div className={styles.textContent}>
              <span className={styles.kicker}>Food for Hunger • Direct Meal Seva</span>
              <h2 className={styles.sectionTitle}>Make a Difference Today</h2>
              <p className={styles.sectionDesc}>
                Aapka ek chhota sa yogdaan kisi zarooratmand ko garam aur poshtik bhojan
                de sakta hai. From Ranka More, Garhwa to cities across India — 100% of
                your donation goes directly toward food procurement and meal distribution.
              </p>

              <div className={styles.featureList}>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <ShieldCheck size={22} color="var(--accent)" />
                  </div>
                  <div>
                    <h4>100% Transparency • Poori Paardarshita</h4>
                    <p>Track every rupee from donation receipt to verified ground drives.</p>
                  </div>
                </div>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <FileText size={22} color="var(--primary-hover)" />
                  </div>
                  <div>
                    <h4>Instant Digital Receipts</h4>
                    <p>Turant downloadable, verifiable receipt aur WhatsApp impact card.</p>
                  </div>
                </div>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <Camera size={22} color="#2563eb" />
                  </div>
                  <div>
                    <h4>Field Photo Proofs • Live Updates</h4>
                    <p>Ranka More, Garhwa aur sabhi cities ki food drive photos dekhein.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.formContainer}>
              <DonationForm />
            </div>
          </div>
        </div>
      </section>

      <TransparencyPreview />
      <ImpactMap />
      <TopDonors />
      <Footer />
    </main>
  );
}
