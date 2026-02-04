import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import de from './locales/de.json';
import en from './locales/en.json';

const resources = {
  de: {
    translation: de,
  },
  en: {
    translation: en,
  },
};

// Get language from localStorage or default to German
const savedLanguage = localStorage.getItem('language') || 'de';

i18n.use(initReactI18next).init({
  resources,
  lng: savedLanguage,
  fallbackLng: 'de', // Default to German as it's currently the primary language

  interpolation: {
    escapeValue: false, // React already does escaping
  },

  // Debug only in development
  debug: process.env.NODE_ENV === 'development',
});

export default i18n;
