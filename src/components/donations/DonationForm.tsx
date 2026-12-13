'use client';
import { useState } from 'react';
import axios from 'axios';
import styles from './DonationForm.module.css';
import Receipt from './Receipt';
import type { DonationRecord, PaymentMethod } from '@/types';
import {
  AlertCircle,
  CreditCard,
  Heart,
  IndianRupee,
  Landmark,
  MapPin,
  MessageSquareHeart,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';

const PRESETS = [
  { amount: 100, meals: 5 },
  { amount: 500, meals: 25 },
  { amount: 1000, meals: 50 },
  { amount: 2500, meals: 125 },
];

const QUICK_CITIES = ['Garhwa', 'Mumbai', 'Delhi', 'Hyderabad', 'Bengaluru'];

interface DonationFormProps {
  initialAmount?: string;
}

export default function DonationForm({ initialAmount }: DonationFormProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<DonationRecord | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: initialAmount && Number(initialAmount) >= 10 ? initialAmount : '500',
    city: '',
    message: '',
    paymentMethod: 'UPI' as PaymentMethod,
    isAnonymous: false,
    website: '',
  });

  const numericAmount = Number(formData.amount) || 0;
  const estimatedMeals = numericAmount >= 10 ? Math.max(1, Math.floor(numericAmount / 20)) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.website) return;

    if (numericAmount < 10) {
      setErrorMsg('Minimum contribution is ₹10.');
      return;
    }
    if (!formData.city.trim()) {
      setErrorMsg('Please enter your city so we can map regional impact.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post<{ success: boolean; donation: DonationRecord }>(
        '/api/donations',
        {
          name: formData.name,
          amount: numericAmount,
          city: formData.city,
          message: formData.message,
          paymentMethod: formData.paymentMethod,
          isAnonymous: formData.isAnonymous,
        }
      );
      if (res.data.success) {
        setSuccessData(res.data.donation);
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      setErrorMsg(msg || 'Could not process your donation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <div className={styles.successArea}>
        <Receipt donation={successData} />
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => setSuccessData(null)}
        >
          Make Another Contribution
        </button>
      </div>
    );
  }

  return (
    <div className={styles.formCard}>
      <div className={styles.header}>
        <div className={styles.shieldBadge}>
          <ShieldCheck color="var(--accent)" size={24} />
          <span>100% Direct to Meals</span>
        </div>
        <h2>Sponsor Fresh Meals</h2>
        <p>Instant digital receipt • Zero platform cut</p>
      </div>

      {errorMsg && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={17} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div>
          <span className={styles.fieldLabel}>Select Meal Pack</span>
          <div className={styles.presets}>
            {PRESETS.map((p) => (
              <button
                key={p.amount}
                type="button"
                onClick={() => setFormData({ ...formData, amount: String(p.amount) })}
                className={`${styles.presetBtn} ${
                  Number(formData.amount) === p.amount ? styles.presetActive : ''
                }`}
              >
                <strong>₹{p.amount.toLocaleString('en-IN')}</strong>
                <span>{p.meals} Meals</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="donation-amount">
            <IndianRupee size={15} /> Custom Amount (₹)
          </label>
          <input
            id="donation-amount"
            type="number"
            placeholder="Min ₹10"
            min={10}
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          />
          {estimatedMeals > 0 && (
            <div className={styles.impactPreview}>
              <Heart size={14} fill="var(--primary)" color="var(--primary)" />
              <span>
                Your <strong>₹{numericAmount.toLocaleString('en-IN')}</strong> funds approx.{' '}
                <strong>{estimatedMeals} warm meals</strong>
              </span>
            </div>
          )}
        </div>

        <div className={styles.twoCol}>
          <div className={styles.inputGroup}>
            <label htmlFor="donor-name">
              <User size={15} /> Full Name
            </label>
            <input
              id="donor-name"
              type="text"
              placeholder={formData.isAnonymous ? 'Anonymous' : 'Your full name'}
              disabled={formData.isAnonymous}
              value={formData.isAnonymous ? '' : formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="donor-city">
              <MapPin size={15} /> City
            </label>
            <input
              id="donor-city"
              type="text"
              placeholder="e.g. Mumbai"
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.cityChips}>
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setFormData({ ...formData, city })}
              className={`${styles.cityChip} ${
                formData.city.toLowerCase() === city.toLowerCase()
                  ? styles.cityChipActive
                  : ''
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="donor-message">
            <MessageSquareHeart size={15} /> Blessing or Dedication (Optional)
          </label>
          <input
            id="donor-message"
            type="text"
            maxLength={200}
            placeholder="e.g. On my birthday / For someone in need"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          />
        </div>

        <div>
          <span className={styles.fieldLabel}>Preferred Payment Mode</span>
          <div className={styles.methodRow}>
            {[
              { id: 'UPI' as PaymentMethod, label: 'UPI / QR', icon: Smartphone },
              { id: 'Card' as PaymentMethod, label: 'Card', icon: CreditCard },
              { id: 'NetBanking' as PaymentMethod, label: 'NetBanking', icon: Landmark },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, paymentMethod: m.id })}
                  className={`${styles.methodBtn} ${
                    formData.paymentMethod === m.id ? styles.methodActive : ''
                  }`}
                >
                  <Icon size={15} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className={styles.checkboxGroup} htmlFor="anonymous">
          <input
            type="checkbox"
            id="anonymous"
            checked={formData.isAnonymous}
            onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
          />
          <span>Donate Anonymously (hide name on public leaderboard)</span>
        </label>

        <div style={{ display: 'none' }} aria-hidden="true">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          />
        </div>

        <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading}>
          {loading
            ? 'Generating Receipt...'
            : `Complete ₹${Math.max(10, numericAmount).toLocaleString('en-IN')} Donation`}
        </button>

        <p className={styles.footerNote}>
          Logged immediately on our public Transparency Ledger with a verifiable receipt ID.
        </p>
      </form>
    </div>
  );
}
