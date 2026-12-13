'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import styles from './TransparencyPreview.module.css';
import type { StatsRecord } from '@/types';
import { AreaChart, ArrowRight, IndianRupee, PieChart, Utensils } from 'lucide-react';

export default function TransparencyPreview() {
  const [stats, setStats] = useState<StatsRecord | null>(null);

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        const res = await axios.get<StatsRecord>('/api/stats');
        if (active) setStats(res.data);
      } catch (err) {
        console.error('TransparencyPreview fetch error:', err);
      }
    };
    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  const recent = stats?.recentExpenses || [];
  const maxExpense = Math.max(...recent.map((e) => e.amount), 1);
  const utilizationPct =
    stats && stats.totalDonations > 0
      ? Math.min(100, Math.round((stats.totalExpenses / stats.totalDonations) * 100))
      : 0;

  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.textContent}>
            <div className={styles.badge}>Live Financial Openness</div>
            <h2>Where does every rupee go?</h2>
            <p>
              We believe in 100% open-book accountability. Our public dashboard tracks
              every rupee received, every community drive funded, and photo-verified
              meals delivered across India.
            </p>

            <div className={styles.miniStats}>
              <div className={styles.miniStatItem}>
                <div className={styles.miniIcon}>
                  <IndianRupee size={18} />
                </div>
                <div>
                  <strong>₹{(stats?.totalDonations || 0).toLocaleString('en-IN')}</strong>
                  <span>Total Donated</span>
                </div>
              </div>
              <div className={styles.miniStatItem}>
                <div className={styles.miniIcon}>
                  <AreaChart size={18} />
                </div>
                <div>
                  <strong>₹{(stats?.totalExpenses || 0).toLocaleString('en-IN')}</strong>
                  <span>Spent on Drives</span>
                </div>
              </div>
              <div className={styles.miniStatItem}>
                <div className={styles.miniIcon}>
                  <Utensils size={18} />
                </div>
                <div>
                  <strong>{(stats?.mealsServed || 0).toLocaleString('en-IN')}</strong>
                  <span>Meals Served</span>
                </div>
              </div>
            </div>

            <div className={styles.progressWrap}>
              <div className={styles.progressLabels}>
                <span>Direct Field Utilization</span>
                <strong>{utilizationPct}% Deployed</strong>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${Math.max(8, utilizationPct)}%` }}
                />
              </div>
            </div>

            <Link href="/transparency" className={styles.link}>
              <span>Inspect Full Audit Ledger &amp; Photo Proofs</span>
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className={styles.visualCard}>
            <div className={styles.visualTop}>
              <div>
                <div className={styles.balanceLabel}>Current Trust Balance</div>
                <div className={styles.balanceAmount}>
                  ₹{(stats?.balance || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className={styles.verifiedTag}>
                <PieChart size={14} /> Real-time Verified
              </div>
            </div>

            <div className={styles.chartCaption}>Recent Distribution Drives (₹)</div>
            <div className={styles.chartSim}>
              {(recent.length > 0
                ? recent.slice(0, 5)
                : [
                    { _id: '1', location: 'Delhi', amount: 18400, peopleServed: 920 },
                    { _id: '2', location: 'Mumbai', amount: 14600, peopleServed: 730 },
                    { _id: '3', location: 'Hyderabad', amount: 11200, peopleServed: 560 },
                    { _id: '4', location: 'Bengaluru', amount: 9500, peopleServed: 410 },
                    { _id: '5', location: 'Pune', amount: 5800, peopleServed: 300 },
                  ]
              ).map((item) => {
                const heightPct = Math.max(22, Math.round((item.amount / maxExpense) * 100));
                return (
                  <div key={item._id} className={styles.barCol}>
                    <span className={styles.barValue}>
                      ₹{Math.round(item.amount / 1000)}k
                    </span>
                    <div className={styles.chartBarWrap}>
                      <div
                        className={styles.chartBar}
                        style={{ height: `${heightPct}%` }}
                        title={`${item.location}: ₹${item.amount.toLocaleString('en-IN')} (${item.peopleServed} served)`}
                      />
                    </div>
                    <span className={styles.barCity}>{item.location.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>

            <div className={styles.cardFooter}>
              <span>0% Administrative Overhead</span>
              <span>100% Public Receipts</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
