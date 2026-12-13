import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import Hero from '@/components/home/Hero';
import HowItWorks from '@/components/home/HowItWorks';
import DonationForm from '@/components/donations/DonationForm';
import TransparencyPreview from '@/components/home/TransparencyPreview';
import ImpactMap from '@/components/home/ImpactMap';
import TopDonors from '@/components/home/TopDonors';
import styles from './page.module.css';
import { Camera, FileText, ShieldCheck } from 'lucide-react';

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
              <span className={styles.kicker}>Direct Meal Sponsorship</span>
              <h2 className={styles.sectionTitle}>Make a Difference Today</h2>
              <p className={styles.sectionDesc}>
                Your small contribution can provide a warm, nutritious meal to someone
                sleeping hungry tonight. Every rupee goes directly toward procurement
                and field distribution.
              </p>

              <div className={styles.featureList}>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <ShieldCheck size={22} color="var(--accent)" />
                  </div>
                  <div>
                    <h4>100% Transparency</h4>
                    <p>Track funds from donation receipt to verified ground meal drives.</p>
                  </div>
                </div>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <FileText size={22} color="var(--primary-hover)" />
                  </div>
                  <div>
                    <h4>Instant Digital Receipts</h4>
                    <p>Downloadable, shareable confirmation with verifiable Receipt ID.</p>
                  </div>
                </div>
                <div className={styles.feature}>
                  <div className={styles.featIcon}>
                    <Camera size={22} color="#2563eb" />
                  </div>
                  <div>
                    <h4>Field Photo Proofs</h4>
                    <p>Browse real drive updates, meals served, and city logs anytime.</p>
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
