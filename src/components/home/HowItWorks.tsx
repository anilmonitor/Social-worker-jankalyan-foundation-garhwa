import Link from 'next/link';
import styles from './HowItWorks.module.css';
import { ArrowRight, HandHeart, MapPin, ShieldCheck, UtensilsCrossed } from 'lucide-react';

const JOURNEYS = [
  {
    icon: HandHeart,
    step: '01',
    title: 'Donate Funds',
    desc: 'Start with ₹10 or sponsor 25+ meals. Receive an instant tax-ready digital receipt.',
    href: '/donate',
    cta: 'Donate Now',
    tone: 'warm',
  },
  {
    icon: UtensilsCrossed,
    step: '02',
    title: 'Share Surplus Food',
    desc: 'Events, restaurants, or homes can list fresh surplus food for verified rapid pickup.',
    href: '/food-listings/donate',
    cta: 'Post Surplus Food',
    tone: 'emerald',
  },
  {
    icon: MapPin,
    step: '03',
    title: 'Find Food Near You',
    desc: 'NGOs and citizens in need can locate verified pickup points and claim meals fast.',
    href: '/food-listings',
    cta: 'Explore Listings',
    tone: 'blue',
  },
  {
    icon: ShieldCheck,
    step: '04',
    title: 'Track Every Rupee',
    desc: 'Inspect live donations, field expenses, people served, and photo distribution proofs.',
    href: '/transparency',
    cta: 'View Audit Ledger',
    tone: 'amber',
  },
];

export default function HowItWorks() {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className={styles.kicker}>Built For Every Citizen</span>
          <h2>Four Simple Ways to Create Impact</h2>
          <p>
            Whether you want to fund a meal, prevent food waste, volunteer locally, or
            verify where funds go — everything works seamlessly in one place.
          </p>
        </div>

        <div className={styles.grid}>
          {JOURNEYS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} href={item.href} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={`${styles.iconWrap} ${styles[item.tone]}`}>
                    <Icon size={22} />
                  </div>
                  <span className={styles.step}>{item.step}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <span className={styles.cta}>
                  {item.cta} <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
