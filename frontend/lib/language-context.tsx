'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Language, getTranslation, Translations } from './translations';
import {
  clearOptionalPreferenceStorage,
  hasPreferencesConsent,
  persistLanguageCookie,
} from './cookie-consent';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
  formatDate: (date: Date) => string;
  formatNumber: (num: number) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Detect browser language and map to supported languages
const detectBrowserLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en';
  
  const browserLang = navigator.language.toLowerCase();
  
  // Map browser languages to our supported languages
  if (browserLang.startsWith('am') || browserLang.includes('ethiopia')) return 'am';
  if (browserLang.startsWith('om') || browserLang.includes('oromo')) return 'om';
  
  // Check for Ethiopian locale variants
  if (browserLang === 'et-ee' || browserLang === 'et') return 'am'; // Ethiopian Amharic
  
  return 'en'; // Default to English
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasPreferencesConsent()) {
      const savedLang = localStorage.getItem('language') as Language;
      if (savedLang && ['en', 'am', 'om'].includes(savedLang)) {
        setLanguage(savedLang);
        document.documentElement.lang = savedLang;
        return;
      }
      const detectedLang = detectBrowserLanguage();
      setLanguage(detectedLang);
      persistLanguageCookie(detectedLang);
      document.documentElement.lang = detectedLang;
    } else {
      clearOptionalPreferenceStorage();
      const detectedLang = detectBrowserLanguage();
      setLanguage(detectedLang);
      document.documentElement.lang = detectedLang;
    }
  }, []);

  useEffect(() => {
    const handleConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<{ preferences?: boolean }>).detail;
      if (detail?.preferences) {
        persistLanguageCookie(language);
      } else {
        clearOptionalPreferenceStorage();
      }
    };
    window.addEventListener('osta:cookie-consent-changed', handleConsentChange);
    return () => window.removeEventListener('osta:cookie-consent-changed', handleConsentChange);
  }, [language]);

  const handleSetLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    if (hasPreferencesConsent()) {
      persistLanguageCookie(lang);
    }

    // Update document language attribute
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, []);

  const t = useCallback((key: keyof Translations) => getTranslation(language, key), [language]);

  // Format dates according to language/locale
  const formatDate = useCallback((date: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };

    switch (language) {
      case 'am':
        // Ethiopian calendar would be ideal, but using Gregorian with Amharic locale
        return new Intl.DateTimeFormat('am-ET', options).format(date);
      case 'om':
        // Oromo locale formatting
        return new Intl.DateTimeFormat('om-ET', options).format(date);
      default:
        return new Intl.DateTimeFormat('en-US', options).format(date);
    }
  }, [language]);

  // Format numbers according to language/locale
  const formatNumber = useCallback((num: number): string => {
    switch (language) {
      case 'am':
        return new Intl.NumberFormat('am-ET').format(num);
      case 'om':
        return new Intl.NumberFormat('om-ET').format(num);
      default:
        return new Intl.NumberFormat('en-US').format(num);
    }
  }, [language]);

  // Determine if current language is RTL (Right-to-Left)
  const isRTL = useMemo(() => language === 'am', [language]); // Amharic can be RTL in some contexts

  const contextValue = useMemo(() => ({
    language,
    setLanguage: handleSetLanguage,
    t,
    formatDate,
    formatNumber,
    isRTL
  }), [language, handleSetLanguage, t, formatDate, formatNumber, isRTL]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Utility function for conditional translation
export function useTranslation(key: keyof Translations, fallback?: string) {
  const { t } = useLanguage();
  return t(key) || fallback || key;
}
