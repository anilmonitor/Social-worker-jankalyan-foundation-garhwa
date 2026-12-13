'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import styles from './ThemeToggle.module.css';

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'darkHeader';
}

export default function ThemeToggle({ variant = 'default' }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${styles.toggleBtn} ${
        variant === 'compact'
          ? styles.compact
          : variant === 'darkHeader'
          ? styles.darkHeader
          : ''
      }`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      data-theme-toggle="true"
    >
      <span className={styles.iconWrap} suppressHydrationWarning>
        {isDark ? <Sun size={17} /> : <Moon size={17} />}
      </span>
      {variant !== 'compact' && variant !== 'darkHeader' && (
        <span className={styles.label} suppressHydrationWarning>
          {isDark ? 'Light' : 'Dark'}
        </span>
      )}
    </button>
  );
}
