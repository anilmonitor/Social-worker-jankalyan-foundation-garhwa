import Link from 'next/link';
import styles from './Footer.module.css';
import { Globe, Heart, Mail, MapPin, ShieldCheck } from 'lucide-react';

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
                <h3>Social Worker Jankalyan Foundation Garhwa</h3>
                <span>Ranka More • Food for Hunger</span>
              </div>
            </div>
            <p className={styles.mission}>
              &ldquo;Bhookh Mitao, Muskaan Baanto — Ek garam thali kisi ki zindagi badal
              sakti hai.&rdquo; Serving Ranka More, Garhwa (Jharkhand) and communities
              across India with 100% transparent donations and zero-waste food rescue.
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
                <Link href="/donate">Donate Meals (₹10+)</Link>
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
            <h4>Community &amp; Transparency</h4>
            <ul>
              <li>
                <Link href="/food-listings">Find Verified Food Near You</Link>
              </li>
              <li>
                <Link href="/transparency">Garhwa &amp; India Photo Proofs</Link>
              </li>
              <li>
                <Link href="/admin">Admin &amp; Verification Portal</Link>
              </li>
              <li>
                <a href="/sitemap.xml">Sitemap</a> • <a href="/robots.txt">Robots.txt</a>
              </li>
            </ul>
          </div>

          <div className={styles.linkCol}>
            <h4>Head Office &amp; Hubs</h4>
            <p className={styles.contactLine}>
              <MapPin size={15} /> Ranka More, Garhwa, Jharkhand • Delhi • Mumbai •
              Hyderabad • Bengaluru
            </p>
            <p className={styles.contactLine}>
              <Globe size={15} />{' '}
              <a
                href="https://socialworkergarhwa.xpertbite.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                socialworkergarhwa.xpertbite.in
              </a>
            </p>
            <p className={styles.contactLine}>
              <Mail size={15} />{' '}
              <a href="mailto:anilarangi6@gmail.com">anilarangi6@gmail.com</a>
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            © {new Date().getFullYear()} Social Worker Jankalyan Foundation Garhwa
            (socialworkergarhwa).
          </p>
          <p>Food for Hunger • हर दान की पूरी पारदर्शिता • Garhwa Ranka More</p>
        </div>
      </div>
    </footer>
  );
}
