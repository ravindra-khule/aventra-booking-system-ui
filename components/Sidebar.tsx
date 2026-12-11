import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, ChevronDown, ChevronRight, ArrowLeft } from 'lucide-react';
import { AdminMenuItem, useAdminMenu } from './adminMenu';
import { useCompanyLogo } from '../src/shared/hooks';

const Sidebar: React.FC = () => {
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

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <img src={logo} alt="Booking by PrismaDot" className="h-9 w-auto rounded-md dark:bg-white dark:px-2 dark:py-1" />
        <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">{t('admin:managementPortal')}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Dashboard - Always visible */}
        <Link
          to="/admin"
          className={`flex items-center gap-3 px-6 py-3 mb-2 transition-colors ${
            isActive('/admin')
              ? 'border-r-4 border-[#ff1b00] bg-red-50 text-[#ff1b00] dark:bg-red-500/15 dark:text-red-400'
              : 'text-gray-700 dark:text-gray-200'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">{t('admin:dashboard')}</span>
        </Link>

        {/* Categories with submenus - filtered by user role */}
        {visibleCategories
          .map((category) => {
            const isExpanded = expandedCategories.includes(category.label);
            const hasActiveItem = isCategoryActive(category.items);

            return (
              <div key={category.label} className="mb-2">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.label)}
                className={`w-full flex items-center justify-between px-6 py-3 transition-colors ${
                  hasActiveItem
                    ? 'bg-red-50 text-[#ff1b00] dark:bg-red-500/15 dark:text-red-400'
                    : 'text-gray-700 dark:text-gray-200'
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

              {/* Submenu Items */}
              {isExpanded && (
                <div className="bg-gray-50">
                  {category.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-6 py-2.5 pl-12 transition-colors ${
                        isActive(item.path)
                          ? 'border-r-4 border-[#ff1b00] bg-red-100 text-[#ff1b00] dark:bg-red-500/20 dark:text-red-400'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {item.icon}
                      <span className="text-sm">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-red-100 text-[#dc2626] dark:bg-red-500/20 dark:text-red-400">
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
          className="flex items-center gap-3 px-3 py-2.5 mb-3 rounded-lg transition-colors hover:bg-gray-100 text-gray-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-medium">{t('admin:backToSite')}</span>
        </Link>
        <div className="rounded-lg p-3 bg-red-50 dark:bg-red-500/15">
          <p className="text-xs font-medium text-[#ff1b00] dark:text-red-400">{t('admin:needHelp')}</p>
          <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
            {t('admin:helpText')}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
