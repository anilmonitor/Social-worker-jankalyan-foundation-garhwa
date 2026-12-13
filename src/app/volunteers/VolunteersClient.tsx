'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import styles from './volunteers.module.css';
import type { VolunteerInterest } from '@/types';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Heart,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';

const CITY_CHIPS = ['Garhwa', 'Mumbai', 'Delhi', 'Hyderabad', 'Bengaluru', 'Pune'];

export default function VolunteersPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [summary, setSummary] = useState<{
    totalVolunteers: number;
    activeVolunteers: number;
    cities: string[];
  } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    interests: 'distribution' as VolunteerInterest,
    availability: 'Weekends & Evenings',
    website: '',
  });

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      try {
        const res = await axios.get<{
          summary: { totalVolunteers: number; activeVolunteers: number; cities: string[] };
        }>('/api/volunteers?scope=summary');
        if (active && res.data.summary) setSummary(res.data.summary);
      } catch (err) {
        console.error('Volunteer summary error:', err);
      }
    };
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (formData.website) return;

    setLoading(true);
    try {
      await axios.post('/api/volunteers', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        interests: formData.interests,
        availability: formData.availability,
      });
      setSuccess(true);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      setErrorMsg(msg || 'Error submitting application. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main>
        <Navbar />
        <div className={styles.successContainer}>
          <div className={styles.successCard}>
            <div className={styles.successIconWrap}>
              <CheckCircle size={56} color="var(--accent)" />
            </div>
            <h1>Application Received!</h1>
            <p>
              Thank you, <strong>{formData.name}</strong>, for stepping forward to serve
              with Social Worker Jankalyan Foundation Garhwa in{' '}
              <strong>{formData.city}</strong>. Our local coordinator will review and
              activate your volunteer profile shortly.
            </p>
            <div className={styles.successActions}>
              <Link href="/" className="btn-primary">
                Return Home
              </Link>
              <Link href="/food-listings" className="btn-secondary">
                Explore Active Pickups
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main>
      <Navbar />
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.badge}>
            Social Worker Jankalyan Foundation Garhwa •{' '}
            {summary ? `${summary.activeVolunteers}+ Active Volunteers` : 'Join Us'}
          </div>
          <h1>Be the Change You Wish to See</h1>
          <p>
            Garhwa Ranka More se poore India tak — Food for Hunger mission ke saath judein,
            surplus food rescue karein aur zarooratmand tak garam khana pahunchayein.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className={styles.grid}>
            <div className={styles.infoSide}>
              <h2>Why Volunteer With Us?</h2>
              <div className={styles.perks}>
                <div className={styles.perk}>
                  <div className={styles.perkIconWrap}>
                    <Heart size={22} />
                  </div>
                  <div>
                    <h4>Direct Human Impact</h4>
                    <p>
                      Serve warm meals outside hospitals, shelters, and transit hubs and
                      witness immediate gratitude.
                    </p>
                  </div>
                </div>
                <div className={styles.perk}>
                  <div className={styles.perkIconWrap}>
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h4>Hyperlocal City Chapters</h4>
                    <p>
                      Serve right in your own neighborhood with flexible weekend or
                      evening drives.
                    </p>
                  </div>
                </div>
                <div className={styles.perk}>
                  <div className={styles.perkIconWrap}>
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h4>Verification &amp; Logistics Support</h4>
                    <p>
                      Help verify surplus food calls and bridge donors with local
                      orphanages or night shelters.
                    </p>
                  </div>
                </div>
                <div className={styles.perk}>
                  <div className={styles.perkIconWrap}>
                    <Users size={22} />
                  </div>
                  <div>
                    <h4>Verified Community Network</h4>
                    <p>
                      Active chapters across{' '}
                      {summary?.cities.length
                        ? summary.cities.join(', ')
                        : 'Delhi, Mumbai, Hyderabad, Bengaluru & Pune'}
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.formCard}>
              <h3>Volunteer Application</h3>
              <p className={styles.formSub}>Takes under 60 seconds to apply</p>

              {errorMsg && (
                <div className={styles.errorBanner} role="alert">
                  <AlertCircle size={17} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                  <label htmlFor="vol-name">Full Name</label>
                  <input
                    id="vol-name"
                    type="text"
                    required
                    placeholder="e.g. Rohan Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="vol-email">Email Address</label>
                    <input
                      id="vol-email"
                      type="email"
                      required
                      placeholder="rohan@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className={styles.inputGroup}>
                    <label htmlFor="vol-phone">Phone Number</label>
                    <input
                      id="vol-phone"
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="vol-city">City</label>
                  <input
                    id="vol-city"
                    type="text"
                    required
                    placeholder="e.g. Hyderabad"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                  <div className={styles.cityChips}>
                    {CITY_CHIPS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFormData({ ...formData, city: c })}
                        className={`${styles.cityChip} ${
                          formData.city.toLowerCase() === c.toLowerCase()
                            ? styles.cityChipActive
                            : ''
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="vol-interest">Area of Interest</label>
                    <select
                      id="vol-interest"
                      value={formData.interests}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          interests: e.target.value as VolunteerInterest,
                        })
                      }
                    >
                      <option value="distribution">Food Distribution</option>
                      <option value="verification">Listing Verification</option>
                      <option value="awareness">Social Awareness</option>
                      <option value="tech">Tech Support</option>
                    </select>
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="vol-avail">
                      <Clock size={14} style={{ display: 'inline', marginRight: 4 }} />
                      Availability
                    </label>
                    <select
                      id="vol-avail"
                      value={formData.availability}
                      onChange={(e) =>
                        setFormData({ ...formData, availability: e.target.value })
                      }
                    >
                      <option value="Weekends & Evenings">Weekends &amp; Evenings</option>
                      <option value="Weekdays Evening">Weekdays Evening</option>
                      <option value="Daily Morning">Daily Morning</option>
                      <option value="Flexible">Flexible / On-Call</option>
                    </select>
                  </div>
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

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Submitting Application...' : 'Register as Volunteer'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
