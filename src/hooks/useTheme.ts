import { useEffect, useState } from 'react';

export type PondTheme = 'dark' | 'light';

const STORAGE_KEY = 'sayali-pond-theme';

export function useTheme() {
  const [theme, setTheme] = useState<PondTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = (): PondTheme => {
    const next: PondTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    window.localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
    return next;
  };

  return { theme, setTheme, toggleTheme };
}
