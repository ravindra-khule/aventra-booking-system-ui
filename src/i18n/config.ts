import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import all translation files
import commonEN from './locales/en/common.json';
import commonSV from './locales/sv/common.json';
import navEN from './locales/en/nav.json';
import navSV from './locales/sv/nav.json';
import homeEN from './locales/en/home.json';
import homeSV from './locales/sv/home.json';
import tourDetailsEN from './locales/en/tourDetails.json';
import tourDetailsSV from './locales/sv/tourDetails.json';
import bookingEN from './locales/en/booking.json';
import bookingSV from './locales/sv/booking.json';
import myPagesEN from './locales/en/myPages.json';
import myPagesSV from './locales/sv/myPages.json';
import waitlistEN from './locales/en/waitlist.json';
import waitlistSV from './locales/sv/waitlist.json';
import adminEN from './locales/en/admin.json';
import adminSV from './locales/sv/admin.json';
import footerEN from './locales/en/footer.json';
import footerSV from './locales/sv/footer.json';
import demoLoginEN from './locales/en/demoLogin.json';
import demoLoginSV from './locales/sv/demoLogin.json';
import settingsEN from './locales/en/settings.json';
import settingsSV from './locales/sv/settings.json';

// Machine-translated bundles - generated locally via .i18n-parts/export-locales.cjs
// so these languages work with zero runtime API calls on any host.
import commonES from './locales/es/common.json';
import navES from './locales/es/nav.json';
import homeES from './locales/es/home.json';
import tourDetailsES from './locales/es/tourDetails.json';
import bookingES from './locales/es/booking.json';
import myPagesES from './locales/es/myPages.json';
import waitlistES from './locales/es/waitlist.json';
import adminES from './locales/es/admin.json';
import footerES from './locales/es/footer.json';
import demoLoginES from './locales/es/demoLogin.json';
import settingsES from './locales/es/settings.json';
import commonDE from './locales/de/common.json';
import navDE from './locales/de/nav.json';
import homeDE from './locales/de/home.json';
import tourDetailsDE from './locales/de/tourDetails.json';
import bookingDE from './locales/de/booking.json';
import myPagesDE from './locales/de/myPages.json';
import waitlistDE from './locales/de/waitlist.json';
import adminDE from './locales/de/admin.json';
import footerDE from './locales/de/footer.json';
import demoLoginDE from './locales/de/demoLogin.json';
import settingsDE from './locales/de/settings.json';
import commonZH from './locales/zh/common.json';
import navZH from './locales/zh/nav.json';
import homeZH from './locales/zh/home.json';
import tourDetailsZH from './locales/zh/tourDetails.json';
import bookingZH from './locales/zh/booking.json';
import myPagesZH from './locales/zh/myPages.json';
import waitlistZH from './locales/zh/waitlist.json';
import adminZH from './locales/zh/admin.json';
import footerZH from './locales/zh/footer.json';
import demoLoginZH from './locales/zh/demoLogin.json';
import settingsZH from './locales/zh/settings.json';

// Initialize i18next
i18n
  .use(LanguageDetector) // Detects user language
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    resources: {
      en: {
        common: commonEN,
        nav: navEN,
        home: homeEN,
        tourDetails: tourDetailsEN,
        booking: bookingEN,
        myPages: myPagesEN,
        waitlist: waitlistEN,
        admin: adminEN,
        footer: footerEN,
        demoLogin: demoLoginEN,
        settings: settingsEN,
      },
      sv: {
        common: commonSV,
        nav: navSV,
        home: homeSV,
        tourDetails: tourDetailsSV,
        booking: bookingSV,
        myPages: myPagesSV,
        waitlist: waitlistSV,
        admin: adminSV,
        footer: footerSV,
        demoLogin: demoLoginSV,
        settings: settingsSV,
      },
      es: {
        common: commonES,
        nav: navES,
        home: homeES,
        tourDetails: tourDetailsES,
        booking: bookingES,
        myPages: myPagesES,
        waitlist: waitlistES,
        admin: adminES,
        footer: footerES,
        demoLogin: demoLoginES,
        settings: settingsES,
      },
      de: {
        common: commonDE,
        nav: navDE,
        home: homeDE,
        tourDetails: tourDetailsDE,
        booking: bookingDE,
        myPages: myPagesDE,
        waitlist: waitlistDE,
        admin: adminDE,
        footer: footerDE,
        demoLogin: demoLoginDE,
        settings: settingsDE,
      },
      zh: {
        common: commonZH,
        nav: navZH,
        home: homeZH,
        tourDetails: tourDetailsZH,
        booking: bookingZH,
        myPages: myPagesZH,
        waitlist: waitlistZH,
        admin: adminZH,
        footer: footerZH,
        demoLogin: demoLoginZH,
        settings: settingsZH,
      },
    },
    fallbackLng: 'en', // Fallback language
    // Bundled languages always work; the backend can enable more at runtime
    // (syncSupportedLanguages extends this list from the languages API).
    supportedLngs: ['en', 'sv', 'es', 'de', 'zh'],
    nonExplicitSupportedLngs: true, // Map regional codes like en-US / sv-SE to en / sv
    defaultNS: 'common', // Default namespace
    interpolation: {
      escapeValue: false, // React already escapes by default
    },
    detection: {
      // Order and from where user language should be detected
      order: ['localStorage', 'navigator'],
      // Keys or params to lookup language from
      lookupLocalStorage: 'preferredLanguage',
      // Cache user language
      caches: ['localStorage'],
    },
  });

export default i18n;
