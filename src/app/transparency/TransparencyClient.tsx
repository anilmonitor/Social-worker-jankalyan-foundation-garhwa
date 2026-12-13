'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import styles from './transparency.module.css';
import type { DonationRecord, ExpenseRecord, StatsRecord } from '@/types';
import {
  Calendar,
  Heart,
  IndianRupee,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'All',
  'Meals',
  'Community Kitchen',
  'Groceries',
  'Logistics',
  'Packaging',
];

export default function TransparencyPage() {
  const [stats, setStats] = useState<StatsRecord | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expenses' | 'donations'>('expenses');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        const [statsRes, expensesRes, donationsRes] = await Promise.all([
          axios.get<StatsRecord>('/api/stats'),
          axios.get<{ expenses: ExpenseRecord[] }>('/api/expenses'),
          axios.get<{ donations: DonationRecord[] }>('/api/donations?limit=50'),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setExpenses(expensesRes.data.expenses || []);
        setDonations(donationsRes.data.donations || []);
      } catch (err) {
        console.error('Transparency fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((exp) => {
      if (categoryFilter !== 'All' && (exp.category || 'Meals') !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${exp.purpose} ${exp.location} ${exp.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [expenses, searchQuery, categoryFilter]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return donations;
    return donations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        (d.message || '').toLowerCase().includes(q)
    );
  }, [donations, searchQuery]);

  const totalServedFromExpenses = expenses.reduce((s, e) => s + (e.peopleServed || 0), 0);
  const avgCostPerMeal =
    stats && totalServedFromExpenses > 0
      ? (stats.totalExpenses / totalServedFromExpenses).toFixed(1)
      : '20.0';

  const utilizationPct =
    stats && stats.totalDonations > 0
      ? Math.min(100, Math.round((stats.totalExpenses / stats.totalDonations) * 100))
      : 0;

  return (
    <main>
      <Navbar />
      <section className={styles.header}>
        <div className="container">
          <span className={styles.badge}>
            <ShieldCheck size={14} /> Open Financial Ledger • Garhwa &amp; India
          </span>
          <h1 className={styles.title}>Transparency Dashboard</h1>
          <p className={styles.subtitle}>
            Har ek rupaya kahan kharch hua aur kitne logon ko khana mila — Social Worker
            Jankalyan Foundation Garhwa ka 100% live public audit aur photo proof dekhein.
          </p>
        </div>
      </section>

      <section className={styles.mainSection}>
        <div className="container">
          <div className={styles.statsGrid}>
            <div className={`${styles.statCard} ${styles.total}`}>
              <div className={styles.statIcon}>
                <IndianRupee size={22} />
              </div>
              <div className={styles.statInfo}>
                <p>Total Donations</p>
                <h3>₹{(stats?.totalDonations || 0).toLocaleString('en-IN')}</h3>
              </div>
            </div>

            <div className={`${styles.statCard} ${styles.expense}`}>
              <div className={styles.statIcon}>
                <TrendingUp size={22} />
              </div>
              <div className={styles.statInfo}>
                <p>Total Spent on Aid</p>
                <h3>₹{(stats?.totalExpenses || 0).toLocaleString('en-IN')}</h3>
              </div>
            </div>

            <div className={`${styles.statCard} ${styles.balance}`}>
              <div className={styles.statIcon}>
                <IndianRupee size={22} />
              </div>
              <div className={styles.statInfo}>
                <p>Available Balance</p>
                <h3>₹{(stats?.balance || 0).toLocaleString('en-IN')}</h3>
              </div>
            </div>

            <div className={`${styles.statCard} ${styles.served}`}>
              <div className={styles.statIcon}>
                <Users size={22} />
              </div>
              <div className={styles.statInfo}>
                <p>Total Meals Served</p>
                <h3>{(stats?.mealsServed || 0).toLocaleString('en-IN')}</h3>
              </div>
            </div>
          </div>

          <div className={styles.auditSummaryBar}>
            <div className={styles.auditMetric}>
              <span>Funds Deployed</span>
              <strong>{utilizationPct}%</strong>
            </div>
            <div className={styles.auditMetric}>
              <span>Avg Cost / Meal</span>
              <strong>₹{avgCostPerMeal}</strong>
            </div>
            <div className={styles.auditMetric}>
              <span>Verified Donors</span>
              <strong>{stats?.donorCount || 0}</strong>
            </div>
            <div className={styles.auditMetric}>
              <span>Active Cities</span>
              <strong>{stats?.citiesCovered || 0}+</strong>
            </div>
            <Link href="/donate" className="btn-primary">
              <Heart size={16} fill="currentColor" /> Contribute Now
            </Link>
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.tabs}>
              <button
                type="button"
                onClick={() => setActiveTab('expenses')}
                className={`${styles.tabBtn} ${
                  activeTab === 'expenses' ? styles.tabActive : ''
                }`}
              >
                Expense Logs &amp; Proofs ({expenses.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('donations')}
                className={`${styles.tabBtn} ${
                  activeTab === 'donations' ? styles.tabActive : ''
                }`}
              >
                Recent Donations Ledger ({donations.length})
              </button>
            </div>

            <div className={styles.searchBox}>
              <Search size={17} />
              <input
                type="text"
                placeholder={
                  activeTab === 'expenses'
                    ? 'Search city or drive purpose...'
                    : 'Search donor name or city...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter transparency logs"
              />
            </div>
          </div>

          {activeTab === 'expenses' && (
            <div className={styles.categoryPills}>
              {EXPENSE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`${styles.catPill} ${
                    categoryFilter === cat ? styles.catActive : ''
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className={styles.emptyState}>Loading public audit logs...</div>
          ) : activeTab === 'expenses' ? (
            <div className={styles.logsList}>
              {filteredExpenses.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>No matching expense logs found.</p>
                </div>
              ) : (
                filteredExpenses.map((expense) => (
                  <article key={expense._id} className={styles.expenseItem}>
                    <div className={styles.expenseHeader}>
                      <div>
                        <span className={styles.categoryTag}>
                          {expense.category || 'Meals'}
                        </span>
                        <h3>{expense.purpose}</h3>
                        <p className={styles.meta}>
                          <span>
                            <Calendar size={14} />{' '}
                            {new Date(expense.date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span>
                            <MapPin size={14} /> {expense.location}
                          </span>
                          <span>
                            <Users size={14} /> <strong>{expense.peopleServed}</strong>{' '}
                            people served
                          </span>
                        </p>
                      </div>
                      <div className={styles.expenseAmount}>
                        -₹{expense.amount.toLocaleString('en-IN')}
                      </div>
                    </div>

                    {expense.proofImage && (
                      <div className={styles.proofContainer}>
                        <button
                          type="button"
                          className={styles.proofButton}
                          onClick={() =>
                            setLightboxImg({
                              src: expense.proofImage!,
                              title: `${expense.purpose} (${expense.location})`,
                            })
                          }
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={expense.proofImage}
                            alt={`Distribution Proof for ${expense.purpose}`}
                            className={styles.proofImg}
                          />
                          <span className={styles.zoomHint}>Click to inspect proof</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          ) : (
            <div className={styles.donationsGrid}>
              {filteredDonations.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>No matching donor contributions found.</p>
                </div>
              ) : (
                filteredDonations.map((don) => (
                  <div key={don._id} className={styles.donationCard}>
                    <div className={styles.donationTop}>
                      <div>
                        <h4>{don.name}</h4>
                        <span className={styles.donationMeta}>
                          <MapPin size={13} /> {don.city} •{' '}
                          {new Date(don.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className={styles.donationAmount}>
                        +₹{don.amount.toLocaleString('en-IN')}
                      </div>
                    </div>
                    {don.message && (
                      <p className={styles.donationMsg}>&ldquo;{don.message}&rdquo;</p>
                    )}
                    <div className={styles.donationTags}>
                      <span>{don.paymentMethod || 'UPI'}</span>
                      <span>~{Math.max(1, Math.floor(don.amount / 20))} meals funded</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {lightboxImg && (
        <div
          className={styles.lightboxBackdrop}
          onClick={() => setLightboxImg(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.lightboxCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightboxHeader}>
              <h4>{lightboxImg.title}</h4>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setLightboxImg(null)}
                aria-label="Close proof preview"
              >
                <X size={18} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxImg.src} alt={lightboxImg.title} className={styles.lightboxImg} />
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
