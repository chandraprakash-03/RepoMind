'use client';

import { useTheme } from './ThemeProvider';
import { HiOutlineSun, HiOutlineMoon } from 'react-icons/hi2';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="w-10 h-10 flex items-center justify-center border border-border bg-background hover:border-foreground transition-all duration-200 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-2"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <HiOutlineMoon className="text-xl" />
      ) : (
        <HiOutlineSun className="text-xl" />
      )}
    </button>
  );
}
