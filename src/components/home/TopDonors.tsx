'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import styles from './TopDonors.module.css';
import type { TopDonorRecord } from '@/types';
import { Award, MapPin, Trophy, User } from 'lucide-react';

export default function TopDonors() {
  const [donors, setDonors] = useState<TopDonorRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchDonors = async () => {
      try {
        const res = await axios.get<{ topDonors: TopDonorRecord[] }>('/api/donations');
        if (active) setDonors(res.data.topDonors || []);
      } catch (err) {
        console.error('Error fetching donors:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDonors();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className={styles.section}>
        <div className="container">
          <div className={styles.header}>
            <Trophy className={styles.icon} size={32} />
            <h2>Hunger Heroes</h2>
            <p>Loading our generous community supporters...</p>
          </div>
        </div>
      </section>
    );
  }

  if (donors.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <Trophy className={styles.icon} size={34} />
          <h2>Hunger Heroes</h2>
          <p>Recognizing compassionate citizens leading the fight against hunger.</p>
        </div>

        <div className={styles.grid}>
          {donors.map((donor, index) => {
            const mealsFunded = Math.max(1, Math.floor(donor.totalAmount / 20));
            const rankClass =
              index === 0
                ? styles.rankGold
                : index === 1
                ? styles.rankSilver
                : index === 2
                ? styles.rankBronze
                : '';
            return (
              <div key={donor._id} className={styles.card}>
                <div className={`${styles.rank} ${rankClass}`}>#{index + 1}</div>
                <div className={styles.avatar}>
                  {donor.lastImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={donor.lastImage} alt={donor._id} />
                  ) : (
                    <User size={24} />
                  )}
                </div>
                <div className={styles.info}>
                  <h3>{donor._id}</h3>
                  <div className={styles.metaRow}>
                    <span className={styles.amount}>
                      ₹{donor.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <span className={styles.mealsBadge}>
                      <Award size={12} /> ~{mealsFunded} meals
                    </span>
                  </div>
                  {donor.city && (
                    <p className={styles.cityTag}>
                      <MapPin size={12} /> {donor.city}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.ctaWrap}>
          <Link href="/donate" className="btn-primary">
            Join the Hunger Heroes
          </Link>
        </div>
      </div>
    </section>
  );
}
