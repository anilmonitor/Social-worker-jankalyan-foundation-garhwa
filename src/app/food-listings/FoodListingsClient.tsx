'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import styles from './food.module.css';
import type { FoodListingRecord } from '@/types';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  HandHeart,
  MapPin,
  Phone,
  Plus,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';

export default function FoodListingsPage() {
  const [listings, setListings] = useState<FoodListingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [foodFilter, setFoodFilter] = useState<'All' | 'Veg' | 'Non-Veg'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available'>('All');

  const [claimingItem, setClaimingItem] = useState<FoodListingRecord | null>(null);
  const [claimForm, setClaimForm] = useState({ claimedBy: '', claimedContact: '' });
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const fetchFood = useCallback(async () => {
    try {
      const res = await axios.get<{ listings: FoodListingRecord[] }>('/api/food');
      setListings(res.data.listings || []);
    } catch (err) {
      console.error('Error fetching food listings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFood();
  }, [fetchFood]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (foodFilter !== 'All' && item.foodType !== foodFilter) return false;
      if (statusFilter === 'Available' && item.status !== 'Available') return false;
      if (q) {
        const hay = `${item.description} ${item.donorName} ${item.location.address} ${
          item.location.city || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, searchQuery, foodFilter, statusFilter]);

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimingItem) return;
    setClaimError('');
    setClaimLoading(true);
    try {
      const res = await axios.patch<{ success: boolean; listing: FoodListingRecord }>(
        '/api/food',
        {
          id: claimingItem._id,
          action: 'claim',
          claimedBy: claimForm.claimedBy,
          claimedContact: claimForm.claimedContact,
        }
      );
      if (res.data.success) {
        setListings((prev) =>
          prev.map((l) => (l._id === claimingItem._id ? res.data.listing : l))
        );
        setToastMsg(`Pickup confirmed for "${claimingItem.donorName}". Please call donor before arriving.`);
        setClaimingItem(null);
        setClaimForm({ claimedBy: '', claimedContact: '' });
        setTimeout(() => setToastMsg(''), 5000);
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      setClaimError(msg || 'Could not claim this listing. Please try again.');
    } finally {
      setClaimLoading(false);
    }
  };

  const formatTimeWindow = (startStr: string, endStr: string) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const opts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
    return `${start.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    })}, ${start.toLocaleTimeString('en-IN', opts)} – ${end.toLocaleTimeString('en-IN', opts)}`;
  };

  return (
    <main>
      <Navbar />
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroInner}>
            <span className={styles.heroBadge}>
              Food for Hunger • Garhwa Ranka More &amp; Pan-India
            </span>
            <h1>Find Verified Food Near You</h1>
            <p>
              Garhwa Ranka More aur poore India ke verified surplus food pickup centers
              dekhein. NGOs, volunteers aur zarooratmand log turant fresh meal pickup
              arrange kar sakte hain.
            </p>
            <div className={styles.heroActions}>
              <Link href="/food-listings/donate" className={styles.shareBtn}>
                <Plus size={18} /> Share Surplus Food
              </Link>
              <Link href="/volunteers" className={styles.volunteerBtn}>
                <HandHeart size={18} /> Volunteer for Pickups
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className="container">
          {toastMsg && (
            <div className={styles.toast} role="status">
              <CheckCircle2 size={18} />
              <span>{toastMsg}</span>
            </div>
          )}

          <div className={styles.filterBar}>
            <div className={styles.searchBox}>
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by city, area, donor, or dish (e.g. Mumbai, Rice)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search food listings"
              />
            </div>

            <div className={styles.filterGroups}>
              <div className={styles.pillGroup}>
                {(['All', 'Veg', 'Non-Veg'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFoodFilter(type)}
                    className={`${styles.filterPill} ${
                      foodFilter === type ? styles.pillActive : ''
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className={styles.pillGroup}>
                <button
                  type="button"
                  onClick={() => setStatusFilter('All')}
                  className={`${styles.filterPill} ${
                    statusFilter === 'All' ? styles.pillActive : ''
                  }`}
                >
                  All Active
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('Available')}
                  className={`${styles.filterPill} ${
                    statusFilter === 'Available' ? styles.pillActive : ''
                  }`}
                >
                  Available Now
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className={styles.loadingState}>Loading verified food pickups...</div>
          ) : filtered.length === 0 ? (
            <div className={styles.empty}>
              <h3>No matching food listings right now</h3>
              <p>
                Try clearing your city filter or share surplus food if you have meals to
                contribute.
              </p>
              <div className={styles.emptyActions}>
                {(searchQuery || foodFilter !== 'All' || statusFilter !== 'All') && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setFoodFilter('All');
                      setStatusFilter('All');
                    }}
                  >
                    Reset Filters
                  </button>
                )}
                <Link href="/food-listings/donate" className="btn-primary">
                  Share Surplus Food
                </Link>
              </div>
            </div>
          ) : (
            <div className={styles.grid}>
              {filtered.map((item) => {
                const isVeg = item.foodType === 'Veg';
                const isClaimed = item.status !== 'Available';
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${item.location.address}`
                )}`;
                return (
                  <article key={item._id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <span
                        className={`${styles.typeBadge} ${
                          isVeg ? styles.vegBadge : styles.nonVegBadge
                        }`}
                      >
                        <span className={styles.typeDot} />
                        {item.foodType}
                      </span>
                      <span
                        className={`${styles.statusBadge} ${
                          isClaimed ? styles.statusClaimed : styles.statusAvailable
                        }`}
                      >
                        {isClaimed ? `Claimed${item.claimedBy ? ` by ${item.claimedBy}` : ''}` : 'Available Now'}
                      </span>
                    </div>

                    <div className={styles.cardInfo}>
                      <h3>{item.description}</h3>
                      <p className={styles.donorBy}>Shared by {item.donorName}</p>

                      <div className={styles.metaList}>
                        <p className={styles.metaRow}>
                          <UtensilsCrossed size={15} />
                          <span>
                            Feeds approx. <strong>{item.quantity} people</strong>
                          </span>
                        </p>
                        <p className={styles.metaRow}>
                          <MapPin size={15} />
                          <span>{item.location.address}</span>
                        </p>
                        <p className={styles.metaRow}>
                          <Clock size={15} />
                          <span>{formatTimeWindow(item.pickupStartTime, item.pickupEndTime)}</span>
                        </p>
                      </div>

                      <div className={styles.cardActions}>
                        <a
                          href={`tel:${item.contactNumber.replace(/\s+/g, '')}`}
                          className={styles.contactBtn}
                        >
                          <Phone size={15} /> Call Donor
                        </a>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.mapBtn}
                        >
                          <ExternalLink size={15} /> Directions
                        </a>
                        {!isClaimed && (
                          <button
                            type="button"
                            onClick={() => {
                              setClaimError('');
                              setClaimingItem(item);
                            }}
                            className={styles.claimBtn}
                          >
                            Request Pickup
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {claimingItem && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setClaimingItem(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-modal-title"
        >
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h3 id="claim-modal-title">Arrange Food Pickup</h3>
                <p>
                  From <strong>{claimingItem.donorName}</strong> ({claimingItem.quantity}{' '}
                  meals)
                </p>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setClaimingItem(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {claimError && <div className={styles.modalError}>{claimError}</div>}

            <form onSubmit={handleClaimSubmit} className={styles.modalForm}>
              <div className={styles.modalField}>
                <label htmlFor="claim-name">Your Name or NGO / Shelter Name</label>
                <input
                  id="claim-name"
                  type="text"
                  required
                  placeholder="e.g. Seva Shelter / Ramesh"
                  value={claimForm.claimedBy}
                  onChange={(e) =>
                    setClaimForm({ ...claimForm, claimedBy: e.target.value })
                  }
                />
              </div>
              <div className={styles.modalField}>
                <label htmlFor="claim-phone">Contact Phone Number</label>
                <input
                  id="claim-phone"
                  type="tel"
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={claimForm.claimedContact}
                  onChange={(e) =>
                    setClaimForm({ ...claimForm, claimedContact: e.target.value })
                  }
                />
              </div>
              <div className={styles.modalActions}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setClaimingItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={claimLoading}>
                  {claimLoading ? 'Confirming...' : 'Confirm Pickup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
