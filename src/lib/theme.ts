'use client';
import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'annseva-theme';
const listeners = new Set<() => void>();

function readDomTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const next: ThemeMode = e.newValue === 'dark' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

export function setThemeImmediate(next: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  listeners.forEach((cb) => cb());
}

export function toggleThemeImmediate(): ThemeMode {
  const next: ThemeMode = readDomTheme() === 'dark' ? 'light' : 'dark';
  setThemeImmediate(next);
  return next;
}

export function useTheme() {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribe,
    readDomTheme,
    () => 'light'
  );
  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme: toggleThemeImmediate,
    setTheme: setThemeImmediate,
  };
}
