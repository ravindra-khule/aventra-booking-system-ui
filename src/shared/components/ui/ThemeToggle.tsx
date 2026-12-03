import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <button
      onClick={toggleTheme}
      className={`btn btn-secondary-dark btn-sm ${className}`}
      title={theme === 'dark' ? t('nav:lightMode') : t('nav:darkMode')}
      aria-label={t('nav:toggleTheme')}
    >
      {theme === 'dark'
        ? <Sun className="h-4 w-4" />
        : <Moon className="h-4 w-4" />
      }
      <span className="font-semibold">
        {theme === 'dark' ? t('nav:lightMode') : t('nav:darkMode')}
      </span>
    </button>
  );
};
