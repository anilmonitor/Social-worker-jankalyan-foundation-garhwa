import Link from 'next/link';
import styles from './Footer.module.css';
import { Heart, Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <div className={styles.brand}>
              <div className={styles.logoIcon}>
                <Heart size={20} fill="var(--primary)" color="var(--primary)" />
              </div>
              <div>
                <h3>FeedOne India</h3>
                <span>AnnSeva • अन्न सेवा</span>
              </div>
            </div>
            <p className={styles.mission}>
              &ldquo;If you cannot feed 100 people, feed one.&rdquo; A community-driven movement
              bringing 100% transparent donations and zero-waste food sharing across India.
            </p>
            <div className={styles.trustBadges}>
              <span>
                <ShieldCheck size={14} /> 100% Audit Proof
              </span>
              <span>
                <Heart size={14} /> 0% Admin Cut
              </span>
            </div>
          </div>

          <div className={styles.linkCol}>
            <h4>For Supporters</h4>
            <ul>
              <li>
                <Link href="/donate">Donate Funds (₹10+)</Link>
              </li>
              <li>
                <Link href="/food-listings/donate">Share Surplus Food</Link>
              </li>
              <li>
                <Link href="/transparency">Live Expense Ledger</Link>
              </li>
              <li>
                <Link href="/volunteers">Become a Volunteer</Link>
              </li>
            </ul>
          </div>

          <div className={styles.linkCol}>
            <h4>For Field &amp; Community</h4>
            <ul>
              <li>
                <Link href="/food-listings">Find Verified Food Near You</Link>
              </li>
              <li>
                <Link href="/transparency">Distribution Photo Proofs</Link>
              </li>
              <li>
                <Link href="/admin">Admin &amp; Verification Portal</Link>
              </li>
            </ul>
          </div>

          <div className={styles.linkCol}>
            <h4>Active Hubs &amp; Contact</h4>
            <p className={styles.contactLine}>
              <MapPin size={15} /> Mumbai • Delhi • Hyderabad • Bengaluru • Pune
            </p>
            <p className={styles.contactLine}>
              <Mail size={15} />{' '}
              <a href="mailto:anilarangi6@gmail.com">anilarangi6@gmail.com</a>
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} FeedOne India (AnnSeva). Built for humanity.</p>
          <p>हर दान की पूरी पारदर्शिता • Transparent Meal Drives</p>
        </div>
      </div>
    </footer>
  );
}
