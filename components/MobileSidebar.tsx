import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { AdminMenuItem, useAdminMenu } from './adminMenu';
import { useCompanyLogo } from '../src/shared/hooks';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileSidebar: React.FC<MobileSidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { t } = useTranslation();
  const { visibleCategories } = useAdminMenu();
  const logo = useCompanyLogo();
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    t('admin:bookings'),
    t('admin:marketing'),
  ]);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const isCategoryActive = (items: AdminMenuItem[]) => {
    return items.some((item) => location.pathname === item.path);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className="fixed top-0 left-0 w-80 bg-white min-h-screen flex flex-col z-50 lg:hidden shadow-xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <img src={logo} alt="Booking by PrismaDot" className="h-9 w-auto rounded-md dark:bg-white dark:px-2 dark:py-1" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('admin:managementPortal')}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {/* Dashboard */}
          <Link
            to="/admin"
            onClick={onClose}
            className={`flex items-center gap-3 px-6 py-3 mb-2 transition-colors ${
              isActive('/admin')
                ? 'bg-red-50 dark:bg-red-500/15 text-[#ff1b00] dark:text-red-400 border-r-4 border-[#ff1b00]'
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">{t('admin:dashboard')}</span>
          </Link>

          {/* Categories - filtered by user role */}
          {visibleCategories
            .map((category) => {
              const isExpanded = expandedCategories.includes(category.label);
              const hasActiveItem = isCategoryActive(category.items);

              return (
                <div key={category.label} className="mb-2">
                  <button
                    onClick={() => toggleCategory(category.label)}
                    className={`w-full flex items-center justify-between px-6 py-3 transition-colors ${
                      hasActiveItem
                        ? 'bg-red-50 dark:bg-red-500/15 text-[#ff1b00] dark:text-red-400'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {category.icon}
                      <span className="font-medium">{category.label}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="bg-gray-50">
                      {category.items.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={onClose}
                          className={`flex items-center gap-3 px-6 py-2.5 pl-12 transition-colors ${
                            isActive(item.path)
                              ? 'bg-red-100 dark:bg-red-500/20 text-[#ff1b00] dark:text-red-400 border-r-4 border-[#ff1b00]'
                              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                          }`}
                        >
                          {item.icon}
                          <span className="text-sm">{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto text-xs bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 mb-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">{t('admin:backToSite')}</span>
          </Link>
          <div className="bg-red-50 dark:bg-red-500/15 rounded-lg p-3">
            <p className="text-xs text-[#ff1b00] dark:text-red-400 font-medium">{t('admin:needHelp')}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {t('admin:helpText')}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export { MobileSidebar };

// Export menu button for header
export const MenuButton: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const { t } = useTranslation();
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
      aria-label={t('admin:openMenu')}
    >
      <Menu className="w-6 h-6 text-gray-700" />
    </button>
  );
};
