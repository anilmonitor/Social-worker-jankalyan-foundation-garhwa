'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import styles from './Hero.module.css';
import type { StatsRecord } from '@/types';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

const PRESET_AMOUNTS = [
  { amount: 100, meals: 5, label: '₹100' },
  { amount: 500, meals: 25, label: '₹500' },
  { amount: 1000, meals: 50, label: '₹1,000' },
  { amount: 2500, meals: 125, label: '₹2,500' },
];

const ROTATING_PHRASES = [
  'Food for Nearby People',
  'Food for Needy People',
  'Food for Hunger',
  'Fresh Meals Daily',
  'Zero Hunger Garhwa',
  'Share Surplus Food',
];

export default function Hero() {
  const [selectedAmount, setSelectedAmount] = useState(500);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [stats, setStats] = useState<StatsRecord | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        const res = await axios.get<StatsRecord>('/api/stats');
        if (active) setStats(res.data);
      } catch (err) {
        console.error('Error fetching hero stats:', err);
      }
    };
    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  const formatCurrency = (num: number) => {
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L+`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K+`;
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K+`;
    return num.toLocaleString('en-IN');
  };

  const mealsPreview = Math.max(1, Math.floor(selectedAmount / 20));
  const latestDrive = stats?.recentExpenses?.[0];

  return (
    <section className={styles.hero}>
      <div className={styles.bgGlowTop} aria-hidden="true" />
      <div className={styles.bgGlowBottom} aria-hidden="true" />

      <div className="container">
        <div className={styles.heroGrid}>
          <div className={styles.content}>
            <div className={styles.badge}>
              <Sparkles size={15} />
              <span>Ranka More, Garhwa • Jharkhand &amp; India</span>
            </div>

            <h1 className={styles.title}>
              <span className={styles.orgTitle}>
                Social Worker Jankalyan Foundation Garhwa
              </span>
              <span className={styles.rotatingSlot} aria-live="polite">
                <span
                  key={phraseIndex}
                  className={styles.rotatingWord}
                  data-hero-rotating="true"
                >
                  {ROTATING_PHRASES[phraseIndex]}
                </span>
              </span>
            </h1>

            <p className={styles.description}>
              Garhwa Ranka More se poore India tak — aapka ek chhota sa yogdaan kisi
              bhukhe ko garam khana aur nayi ummeed de sakta hai. 100% transparent
              donations &amp; verified photo proofs.
            </p>

            <div className={styles.hindiQuotes}>
              <p>❂ हे ईश्वर मुझे अधिक लेने के नहीं, अधिक देने के योग्य बनाओ</p>
              <p>❂ यदि आप सौ लोगों को भोजन नहीं दे सकते तो सिर्फ एक को भोजन दीजिए</p>
              <p>❂ Ek koshish insaniyat ke naam — Food for Hunger, Garhwa Ranka More.</p>
            </div>

            <div className={styles.actions}>
              <Link href="/donate" className="btn-primary">
                <Heart size={17} fill="currentColor" />
                <span>Donate a Meal</span>
              </Link>
              <Link href="/food-listings/donate" className="btn-secondary">
                <UtensilsCrossed size={17} />
                <span>Share Surplus Food</span>
              </Link>
              <Link href="/transparency" className={styles.textLink}>
                <span>View Impact Logs</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className={styles.trustRow}>
              <span>
                <CheckCircle2 size={15} /> Instant Digital Receipt
              </span>
              <span>
                <CheckCircle2 size={15} /> Photo-Verified Drives
              </span>
              <span>
                <CheckCircle2 size={15} /> 0% Admin Fees
              </span>
            </div>

            <div className={styles.stats}>
              <div className={styles.statItem}>
                <h3>{stats ? formatNumber(stats.mealsServed) : '—'}</h3>
                <p>Meals Served</p>
              </div>
              <div className={styles.statItem}>
                <h3>{stats ? formatCurrency(stats.totalDonations) : '—'}</h3>
                <p>Donations Raised</p>
              </div>
              <div className={styles.statItem}>
                <h3>{stats ? `${stats.citiesCovered}+` : '—'}</h3>
                <p>Active Cities</p>
              </div>
              <div className={styles.statItem}>
                <h3>{stats ? `${stats.activeVolunteers}+` : '—'}</h3>
                <p>Volunteers</p>
              </div>
            </div>
          </div>

          <div className={styles.showcaseCard}>
            <div className={styles.cardTop}>
              <span className={styles.liveChip}>
                <span className={styles.liveDot} /> Live Meal Calculator
              </span>
              <span className={styles.rateTag}>₹20 = 1 Fresh Meal</span>
            </div>

            <h2 className={styles.cardHeading}>See What Your Kindness Feeds</h2>
            <p className={styles.cardSub}>
              Choose a quick contribution below — every rupee goes directly toward meals.
            </p>

            <div className={styles.presetGrid}>
              {PRESET_AMOUNTS.map((item) => (
                <button
                  key={item.amount}
                  type="button"
                  onClick={() => setSelectedAmount(item.amount)}
                  className={`${styles.presetBtn} ${
                    selectedAmount === item.amount ? styles.presetActive : ''
                  }`}
                >
                  <strong>{item.label}</strong>
                  <span>{item.meals} Meals</span>
                </button>
              ))}
            </div>

            <div className={styles.impactResult}>
              <div>
                <span className={styles.impactLabel}>Your Contribution Impact</span>
                <h3>{mealsPreview} Warm Meals Served</h3>
              </div>
              <div className={styles.impactEmoji} aria-hidden="true">
                🍲
              </div>
            </div>

            <Link
              href={`/donate?amount=${selectedAmount}`}
              className={`btn-primary ${styles.cardCta}`}
            >
              <span>Donate ₹{selectedAmount.toLocaleString('en-IN')} Now</span>
              <ArrowRight size={17} />
            </Link>

            <div className={styles.latestDriveBox}>
              <div className={styles.driveHeader}>
                <ShieldCheck size={16} color="var(--accent)" />
                <span>Latest Verified Distribution</span>
              </div>
              {latestDrive ? (
                <div className={styles.driveMeta}>
                  <strong>{latestDrive.purpose}</strong>
                  <p>
                    <MapPin size={13} /> {latestDrive.location} •{' '}
                    <b>{latestDrive.peopleServed} people served</b>
                  </p>
                </div>
              ) : (
                <div className={styles.driveMeta}>
                  <strong>Community Meal Drives Active Daily</strong>
                  <p>100% public expense proofs tracked on our transparency ledger.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
