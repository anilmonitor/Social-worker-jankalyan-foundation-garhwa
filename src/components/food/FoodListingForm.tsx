'use client';
import { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import styles from './FoodListingForm.module.css';
import type { FoodType } from '@/types';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Info,
  LocateFixed,
  MapPin,
  Phone,
  UtensilsCrossed,
} from 'lucide-react';

function getDefaultTimeRange() {
  const now = new Date();
  const start = new Date(now.getTime() + 30 * 60 * 1000);
  const end = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const toLocalInput = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };
  return { start: toLocalInput(start), end: toLocalInput(end) };
}

export default function FoodListingForm() {
  const defaults = getDefaultTimeRange();
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    donorName: '',
    foodType: 'Veg' as FoodType,
    description: '',
    quantity: '',
    city: '',
    address: '',
    lat: 19.076,
    lng: 72.8777,
    pickupStartTime: defaults.start,
    pickupEndTime: defaults.end,
    contactNumber: '',
    website: '',
  });

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationMsg('GPS not available in this browser — enter address manually.');
      return;
    }
    setLocating(true);
    setLocationMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        }));
        setLocationMsg('GPS coordinates attached for easier map directions!');
        setLocating(false);
      },
      () => {
        setLocationMsg('Location permission denied — your address will still work fine.');
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (formData.website) return;

    const start = new Date(formData.pickupStartTime);
    const end = new Date(formData.pickupEndTime);
    if (end <= start) {
      setErrorMsg('Pickup end time must be after pickup start time.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post<{ success: boolean }>('/api/food', {
        donorName: formData.donorName,
        foodType: formData.foodType,
        description: formData.description,
        quantity: Number(formData.quantity),
        location: {
          address: formData.address,
          city: formData.city,
          lat: formData.lat,
          lng: formData.lng,
        },
        pickupStartTime: start.toISOString(),
        pickupEndTime: end.toISOString(),
        contactNumber: formData.contactNumber,
      });
      if (res.data.success) {
        setSuccess(true);
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      setErrorMsg(msg || 'Error submitting listing. Please check all fields.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            <CheckCircle size={52} />
          </div>
          <h2>Surplus Food Submitted!</h2>
          <p>
            Thank you for sharing surplus food. Our verification team will review your
            contact details shortly so nearby NGOs and volunteers can arrange pickup.
          </p>
          <div className={styles.successActions}>
            <Link href="/food-listings" className="btn-primary">
              Browse Food Listings
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSuccess(false);
                setFormData({
                  ...formData,
                  description: '',
                  quantity: '',
                });
              }}
            >
              Share Another Listing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {errorMsg && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={17} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.sectionHeader}>
          <UtensilsCrossed className={styles.icon} size={20} />
          <div>
            <h3>Food Details</h3>
            <p>Tell us what you&apos;d like to share</p>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="food-donor-name">Donor / Organization Name</label>
          <input
            id="food-donor-name"
            type="text"
            required
            placeholder="e.g. Royal Banquet / Anjali Mehta"
            value={formData.donorName}
            onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
          />
        </div>

        <div className={styles.grid}>
          <div className={styles.inputGroup}>
            <label>Food Type</label>
            <div className={styles.typeToggle}>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, foodType: 'Veg' })}
                className={`${styles.typeOption} ${
                  formData.foodType === 'Veg' ? styles.vegSelected : ''
                }`}
              >
                ● Vegetarian
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, foodType: 'Non-Veg' })}
                className={`${styles.typeOption} ${
                  formData.foodType === 'Non-Veg' ? styles.nonVegSelected : ''
                }`}
              >
                ● Non-Veg
              </button>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="food-quantity">Quantity (Feeds how many?)</label>
            <input
              id="food-quantity"
              type="number"
              min={1}
              required
              placeholder="e.g. 50"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="food-desc">Food Description &amp; Packing</label>
          <textarea
            id="food-desc"
            rows={3}
            required
            placeholder="e.g. 50 fresh Dal Tadka, Rice & Chapati containers packed hygienically"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className={styles.sectionHeader}>
          <MapPin className={styles.icon} size={20} />
          <div>
            <h3>Pickup Location</h3>
            <p>Where can volunteers or shelters collect the food?</p>
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.inputGroup}>
            <label htmlFor="food-city">City</label>
            <input
              id="food-city"
              type="text"
              required
              placeholder="e.g. Mumbai"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
          </div>
          <div className={styles.inputGroup}>
            <label>GPS Pin (Optional)</label>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className={styles.gpsBtn}
            >
              <LocateFixed size={16} />
              <span>{locating ? 'Locating...' : 'Attach My Location'}</span>
            </button>
          </div>
        </div>

        {locationMsg && <p className={styles.gpsNote}>{locationMsg}</p>}

        <div className={styles.inputGroup}>
          <label htmlFor="food-address">Full Pickup Address &amp; Landmark</label>
          <input
            id="food-address"
            type="text"
            required
            placeholder="e.g. Gate 2, Green Valley Banquet, Bandra West, Mumbai"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        <div className={styles.sectionHeader}>
          <Clock className={styles.icon} size={20} />
          <div>
            <h3>Pickup Window</h3>
            <p>When is the food fresh and ready for collection?</p>
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.inputGroup}>
            <label htmlFor="pickup-start">Pickup Start Time</label>
            <input
              id="pickup-start"
              type="datetime-local"
              required
              value={formData.pickupStartTime}
              onChange={(e) =>
                setFormData({ ...formData, pickupStartTime: e.target.value })
              }
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="pickup-end">Best Before / End Time</label>
            <input
              id="pickup-end"
              type="datetime-local"
              required
              value={formData.pickupEndTime}
              onChange={(e) =>
                setFormData({ ...formData, pickupEndTime: e.target.value })
              }
            />
          </div>
        </div>

        <div className={styles.sectionHeader}>
          <Phone className={styles.icon} size={20} />
          <div>
            <h3>Contact Details</h3>
            <p>Direct phone for pickup coordination</p>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="food-phone">Contact Phone Number</label>
          <input
            id="food-phone"
            type="tel"
            required
            placeholder="+91 98XXX XXXXX"
            value={formData.contactNumber}
            onChange={(e) =>
              setFormData({ ...formData, contactNumber: e.target.value })
            }
          />
        </div>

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

        <div className={styles.infoBox}>
          <Info size={18} />
          <p>
            Please ensure all food is freshly prepared, hygienically covered, and safe
            for consumption. Our team verifies listings quickly before publishing.
          </p>
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Submitting Listing...' : 'Post Surplus Food Listing'}
        </button>
      </form>
    </div>
  );
}
