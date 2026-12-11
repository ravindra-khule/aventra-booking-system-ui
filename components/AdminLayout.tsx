import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { UserRole } from '../types';
import { LogOut, Globe, User as UserIcon, Search, X, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '../src/shared/components/ui/ThemeToggle';
import { useCompanyLogo } from '../src/shared/hooks';
import Sidebar from './Sidebar';
import { MobileSidebar, MenuButton } from './MobileSidebar';
import AdminSearch from './AdminSearch';

export const AdminLayout = ({ children }: { children?: React.ReactNode }) => {
  const { user, logout, login } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const logo = useCompanyLogo();

  const handleLogin = async (email: string, password: string, role: UserRole) => {
    await login(email, password, role);
    
    // Navigate based on role
    if (role === UserRole.CUSTOMER || role === UserRole.GUEST) {
      navigate('/');
    } else {
      navigate('/admin');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // resolvedLanguage is normalized to 'en' or 'sv' even when the browser reports
  // regional codes like 'en-US' or 'sv-SE'
  const isSwedish = (i18n.resolvedLanguage || i18n.language || 'en').startsWith('sv');

  const toggleLanguage = () => {
    i18n.changeLanguage(isSwedish ? 'en' : 'sv');
  };

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Left Side - Mobile Menu & Breadcrumb */}
              <div className="flex items-center gap-4">
                <MenuButton onClick={() => setIsMobileMenuOpen(true)} />
                
                {/* Logo - visible on mobile when sidebar is hidden */}
                <div className="lg:hidden">
                  <img src={logo} alt="Booking by PrismaDot" className="h-8 w-auto rounded-md dark:bg-white dark:px-2 dark:py-1" />
                </div>
              </div>

              {/* Center - Menu Search (tablet and up) */}
              <div className="hidden sm:flex flex-1 justify-center px-4">
                <div className="w-full max-w-md">
                  <AdminSearch />
                </div>
              </div>

              {/* Right Side - User Actions */}
              <div className="flex items-center gap-3">
                {/* Back to Site - hidden on phones; mobile drawer has the same link */}
                <Link
                  to="/"
                  className="btn btn-primary btn-sm hidden sm:inline-flex"
                  title={t('admin:backToSite')}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('admin:backToSite')}</span>
                </Link>

                {/* Mobile Search Toggle */}
                <button
                  onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                  className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                  aria-label={t('admin:search')}
                >
                  {isMobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
                </button>

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Language Toggle */}
                <button
                  onClick={toggleLanguage}
                  className="btn btn-secondary-dark btn-sm"
                  title={isSwedish ? t('admin:switchToEnglish') : t('admin:switchToSwedish')}
                >
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">{isSwedish ? 'SV' : 'EN'}</span>
                </button>

                {/* User Info */}
                {user && (
                  <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
                    <div className="hidden md:flex flex-col text-right">
                      <span className="text-sm font-medium text-black">{user.name}</span>
                      <span className="text-xs text-gray-500">{user.role}</span>
                    </div>
                    
                    {/* User Avatar - hidden on phones to keep the header from overflowing */}
                    <div className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center bg-red-50 dark:bg-red-500/15">
                      <UserIcon className="w-4 h-4" style={{ color: '#ff1b00' }} />
                    </div>

                    {/* Logout Button */}
                    <button
                      onClick={handleLogout}
                      className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                      title={t('common:logout')}
                    >
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Search Row */}
            {isMobileSearchOpen && (
              <div className="sm:hidden py-3 border-t border-gray-200">
                <AdminSearch autoFocus onNavigate={() => setIsMobileSearchOpen(false)} />
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
              <div className="mb-2 sm:mb-0">
                &copy; {new Date().getFullYear()} {t('admin:footer.copyright')}
              </div>
              <div className="flex gap-4">
                <a href="#" className="hover:text-gray-700 transition-colors">{t('admin:footer.support')}</a>
                <a href="#" className="hover:text-gray-700 transition-colors">{t('admin:footer.documentation')}</a>
                <a href="#" className="hover:text-gray-700 transition-colors">{t('admin:footer.privacy')}</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
