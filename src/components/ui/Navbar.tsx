'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';
import { Heart, Menu, ShieldCheck, UtensilsCrossed, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/transparency', label: 'Transparency' },
  { href: '/food-listings', label: 'Find Food' },
  { href: '/food-listings/donate', label: 'Share Food' },
  { href: '/volunteers', label: 'Volunteer' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenForPath(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`${styles.navbar} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={`container ${styles.navInner}`}>
          <Link
            href="/"
            className={styles.logo}
            aria-label="Social Worker Jankalyan Foundation Garhwa Home"
          >
            <div className={styles.logoIcon}>
              <Image
                src="/images/org-logo.png"
                alt="Social Worker Jankalyan Foundation Garhwa"
                width={42}
                height={42}
                className={styles.logoImg}
                priority
              />
            </div>
            <div className={styles.logoText}>
              <span className={styles.mainTitle}>Social Worker Jankalyan</span>
              <span className={styles.subTitle}>Foundation Garhwa</span>
            </div>
          </Link>

          <nav className={styles.desktopNav} aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${active ? styles.activeLink : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.desktopActions}>
            <ThemeToggle />
            <Link href="/admin" className={styles.adminLink} title="Admin Dashboard">
              <ShieldCheck size={16} />
              <span>Admin</span>
            </Link>
            <Link href="/donate" className={`btn-primary ${styles.donateBtn}`}>
              <Heart size={16} fill="currentColor" />
              <span>Donate Now</span>
            </Link>
          </div>

          <div className={styles.mobileControls}>
            <ThemeToggle variant="compact" />
            <Link href="/donate" className={styles.mobileQuickDonate}>
              Donate
            </Link>
            <button
              type="button"
              className={styles.menuBtn}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setOpenForPath(mobileOpen ? null : pathname)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setOpenForPath(null)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.mobileDrawer} ${mobileOpen ? styles.drawerOpen : ''}`}
        aria-label="Mobile Navigation"
      >
        <div className={styles.drawerHeader}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <Image
                src="/images/org-logo.png"
                alt="Social Worker Jankalyan Foundation Garhwa"
                width={40}
                height={40}
                className={styles.logoImg}
                priority
              />
            </div>
            <div className={styles.logoText}>
              <span className={styles.mainTitle}>Social Worker Jankalyan</span>
              <span className={styles.subTitle}>Foundation Garhwa</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label="Close menu"
            onClick={() => setOpenForPath(null)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.drawerLinks}>
          <Link
            href="/"
            className={`${styles.drawerLink} ${pathname === '/' ? styles.drawerActive : ''}`}
          >
            Home
          </Link>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.drawerLink} ${active ? styles.drawerActive : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className={`${styles.drawerLink} ${pathname === '/admin' ? styles.drawerActive : ''}`}
          >
            <ShieldCheck size={17} /> Admin Portal
          </Link>
        </nav>

        <div className={styles.drawerActions}>
          <Link href="/donate" className="btn-primary" style={{ width: '100%' }}>
            <Heart size={17} fill="currentColor" /> Donate a Meal (₹10+)
          </Link>
          <Link href="/food-listings/donate" className="btn-secondary" style={{ width: '100%' }}>
            <UtensilsCrossed size={17} /> Share Surplus Food
          </Link>
        </div>
      </aside>
    </>
  );
}
