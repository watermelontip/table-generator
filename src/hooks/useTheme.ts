import { useState, useEffect } from 'react';
export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tablegenerator-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) { root.classList.add('dark'); } else { root.classList.remove('dark'); }
    localStorage.setItem('tablegenerator-theme', isDark ? 'dark' : 'light');
  }, [isDark]);
  const toggle = () => setIsDark(prev => !prev);
  return { isDark, toggle };
}