'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Check, CheckCircle, Download, MessageCircle, Share2 } from 'lucide-react';
import styles from './Receipt.module.css';
import type { DonationRecord } from '@/types';

interface ReceiptProps {
  donation: DonationRecord;
}

export default function Receipt({ donation }: ReceiptProps) {
  const [copied, setCopied] = useState(false);

  const date = new Date(donation.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const mealsCount = Math.max(1, Math.floor(donation.amount / 20));
  const receiptCode = `#AS-${donation._id.substring(0, 8).toUpperCase()}`;

  const shareText = `I just contributed ₹${donation.amount.toLocaleString(
    'en-IN'
  )} to Social Worker Jankalyan Foundation Garhwa to help serve ~${mealsCount} meals! Join the movement for a hunger-free India.`;

  const handleDownload = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Social Worker Jankalyan Foundation Garhwa — Meal Donation Receipt',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if dismissed or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText} ${typeof window !== 'undefined' ? window.location.origin : ''}`
  )}`;

  return (
    <div className={styles.receiptContainer}>
      <div className={styles.receiptCard}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>
              <Image
                src="/images/org-logo.png"
                alt="Social Worker Jankalyan Foundation Garhwa Logo"
                width={48}
                height={48}
                className={styles.logoImg}
              />
            </span>
            <div>
              <h3>Social Worker Jankalyan Foundation Garhwa</h3>
              <p>Ranka More, Garhwa • Food for Hunger</p>
            </div>
          </div>
          <div className={styles.status}>
            <CheckCircle size={15} /> Verified
          </div>
        </div>

        <div className={styles.divider} />

        <div className={styles.content}>
          <div className={styles.receiptTitle}>Official Digital Receipt</div>
          <p className={styles.thankYou}>
            नमस्ते <strong>{donation.name}</strong>, <br />
            आपके दान के लिए धन्यवाद। आपका योगदान किसी भूखे का पेट भरने में मदद करेगा।
          </p>

          <div className={styles.amountBox}>
            <span>Amount Contributed</span>
            <h1>₹{donation.amount.toLocaleString('en-IN')}</h1>
            {donation.paymentMethod && (
              <small>Mode: {donation.paymentMethod}</small>
            )}
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <label>Receipt ID</label>
              <p>{receiptCode}</p>
            </div>
            <div className={styles.detailItem}>
              <label>Date</label>
              <p>{date}</p>
            </div>
            <div className={styles.detailItem}>
              <label>Donor</label>
              <p>{donation.name}</p>
            </div>
            <div className={styles.detailItem}>
              <label>City</label>
              <p>{donation.city}</p>
            </div>
          </div>

          {donation.message && (
            <div className={styles.dedicationBox}>
              <span>Dedication Note:</span> &ldquo;{donation.message}&rdquo;
            </div>
          )}

          <div className={styles.impactNote}>
            <p>
              This contribution funds approximately{' '}
              <strong>{mealsCount} warm meals</strong> with 100% public expense tracking.
            </p>
          </div>
        </div>

        <div className={styles.footer}>
          <p>Digital Receipt • Social Worker Jankalyan Foundation Garhwa</p>
          <p>100% Transparency • 0% Administrative Fees</p>
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={handleDownload} className={styles.actionBtn}>
          <Download size={17} /> Print / PDF
        </button>
        <button type="button" onClick={handleShare} className={styles.actionBtn}>
          {copied ? <Check size={17} color="var(--accent)" /> : <Share2 size={17} />}
          {copied ? 'Copied!' : 'Share Impact'}
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.whatsappBtn}
        >
          <MessageCircle size={17} /> WhatsApp
        </a>
      </div>
    </div>
  );
}
