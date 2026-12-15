'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import styles from './Hero.module.css';
import type { StatsRecord } from '@/types';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  UtensilsCrossed,
} from 'lucide-react';

const ROTATING_PHRASES = [
  'Food for Nearby People',
  'Food for Needy People',
  'Food for Hunger',
  'Fresh Meals Daily',
  'Zero Hunger Garhwa',
  'Share Surplus Food',
];

const HERO_GALLERY = [
  {
    src: '/images/hero-seva-relief.jpg',
    alt: 'Volunteers serving freshly cooked dal, rice, and vegetable meals to elderly neighborhood residents',
    tag: 'Community Meal Seva',
    title: 'Daily Hot Meals Served With Dignity',
    subtitle: 'Fresh dal, steamed rice, and seasonal sabzi shared with elders and families.',
  },
  {
    src: '/images/hero-seva-kitchen.jpg',
    alt: 'Hands packing steaming khichdi, chapati rotis, and mixed vegetable curry inside community kitchen',
    tag: 'Community Kitchen',
    title: 'Nutritious Khichdi, Roti & Veg Preparation',
    subtitle: 'Cleanly cooked warm food packets prepared fresh every day.',
  },
  {
    src: '/images/hero-seva-sharing.jpg',
    alt: 'Volunteers handing healthy food packets, fruits, and clean water to happy children and workers',
    tag: 'Street Food Relief',
    title: 'Reaching Children & Daily Workers Nearby',
    subtitle: 'Bringing nourishing meals, fresh fruits, and smiles to local neighborhoods.',
  },
];

export default function Hero() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [stats, setStats] = useState<StatsRecord | null>(null);

  useEffect(() => {
    const phraseTimer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2600);
    return () => clearInterval(phraseTimer);
  }, []);

  useEffect(() => {
    const photoTimer = setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % HERO_GALLERY.length);
    }, 4500);
    return () => clearInterval(photoTimer);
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

  const activePhoto = HERO_GALLERY[photoIndex];

  const prevPhoto = () =>
    setPhotoIndex((prev) => (prev - 1 + HERO_GALLERY.length) % HERO_GALLERY.length);

  const nextPhoto = () =>
    setPhotoIndex((prev) => (prev + 1) % HERO_GALLERY.length);

  return (
    <section className={styles.hero}>
      <div className={styles.bgGlowTop} aria-hidden="true" />
      <div className={styles.bgGlowBottom} aria-hidden="true" />

      <div className="container">
        <div className={styles.heroGrid}>
          <div className={styles.content}>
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
              bhukhe ko garam khana aur nayi ummeed de sakta hai. Har din taaza bhojan,
              surplus food rescue aur seva drives.
            </p>

            <div className={styles.hindiQuotes}>
              <p>❂ कोई भी भूखा न सोए — आइए मिलकर हर जरूरतमंद तक ताज़ा भोजन पहुँचाएँ।</p>
              <p>❂ किसी भूखे को एक वक्त की रोटी देना सबसे बड़ी इंसानियत और सच्ची सेवा है।</p>
              <p>❂ Ek thali pyaar aur ummeed ki — Food for Needy People, Garhwa &amp; India.</p>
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
                <span className={styles.liveDot} /> Community Food Seva
              </span>
              <span className={styles.slideCounter}>
                {photoIndex + 1} / {HERO_GALLERY.length}
              </span>
            </div>

            <div className={styles.mainPhotoWrap}>
              <Image
                key={activePhoto.src}
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                priority
                className={styles.mainPhoto}
              />
              <div className={styles.photoOverlay} />

              <button
                type="button"
                onClick={prevPhoto}
                className={`${styles.navArrow} ${styles.prevArrow}`}
                aria-label="Previous seva photo"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                className={`${styles.navArrow} ${styles.nextArrow}`}
                aria-label="Next seva photo"
              >
                <ChevronRight size={18} />
              </button>

              <div className={styles.photoCaption}>
                <span className={styles.photoTag}>{activePhoto.tag}</span>
                <h3>{activePhoto.title}</h3>
                <p>{activePhoto.subtitle}</p>
              </div>
            </div>

            <div className={styles.thumbGrid} role="tablist" aria-label="Food seva gallery">
              {HERO_GALLERY.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  role="tab"
                  aria-selected={photoIndex === idx}
                  aria-label={`View photo ${idx + 1}: ${item.title}`}
                  onClick={() => setPhotoIndex(idx)}
                  className={`${styles.thumbBtn} ${
                    photoIndex === idx ? styles.thumbActive : ''
                  }`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="160px"
                    className={styles.thumbImg}
                  />
                </button>
              ))}
            </div>

            <div className={styles.galleryFooter}>
              <p>Har din zarooratmand tak garam aur poshtik bhojan.</p>
              <Link href="/food-listings" className={styles.galleryLink}>
                <span>Explore Nearby Food</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
