import React from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ theme, toggleTheme }) {
  return (
    <button 
      className="theme-switch" 
      onClick={toggleTheme} 
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle Theme"
      type="button"
    >
      {theme === 'dark' ? (
        <Sun size={20} className="text-yellow-400" style={{ color: '#fbbf24' }} />
      ) : (
        <Moon size={20} style={{ color: '#475569' }} />
      )}
    </button>
  );
}
