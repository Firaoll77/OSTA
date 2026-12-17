'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface CookiePreferences {
  necessary: true;
  preferences: boolean;
  thirdPartyMaps: boolean;
  updatedAt: string;
}

const CONSENT_COOKIE_NAME = 'osta_cookie_consent';
const CONSENT_STORAGE_KEY = 'osta_cookie_consent';
const LANG_COOKIE_NAME = 'osta_lang';
const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 days

const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  preferences: false,
  thirdPartyMaps: false,
  updatedAt: '',
};

interface CookieConsentContextType {
  consent: CookiePreferences;
  hasResponded: boolean;
  hydrated: boolean;
  isModalOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (partial: Partial<Pick<CookiePreferences, 'preferences' | 'thirdPartyMaps'>>) => void;
}

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

function readCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === 'undefined') return;
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function readStoredCookiePreferences(): CookiePreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawCookie = readCookieValue(CONSENT_COOKIE_NAME);
    const rawStorage = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    const raw = rawCookie || rawStorage;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      necessary: true,
      preferences: Boolean(parsed.preferences),
      thirdPartyMaps: Boolean(parsed.thirdPartyMaps),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

export function hasPreferencesConsent(): boolean {
  const stored = readStoredCookiePreferences();
  return Boolean(stored?.preferences);
}

export function persistLanguageCookie(lang: string) {
  if (typeof window === 'undefined') return;
  if (!hasPreferencesConsent()) return;
  try {
    window.localStorage.setItem('language', lang);
    writeCookie(LANG_COOKIE_NAME, lang, CONSENT_MAX_AGE_SECONDS);
  } catch {
    // Ignore storage quota errors
  }
}

export function clearOptionalPreferenceStorage() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('language');
    window.localStorage.removeItem('lang');
    deleteCookie(LANG_COOKIE_NAME);
  } catch {
    // Ignore storage access errors
  }
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<CookiePreferences>(DEFAULT_PREFERENCES);
  const [hasResponded, setHasResponded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const stored = readStoredCookiePreferences();
    if (stored) {
      setConsent(stored);
      setHasResponded(true);
    }
    setHydrated(true);
  }, []);

  const persistConsent = useCallback((next: CookiePreferences) => {
    setConsent(next);
    setHasResponded(true);
    setIsModalOpen(false);

    if (typeof window !== 'undefined') {
      const serialized = JSON.stringify(next);
      writeCookie(CONSENT_COOKIE_NAME, serialized, CONSENT_MAX_AGE_SECONDS);
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
      } catch {
        // Ignore storage errors
      }
      if (!next.preferences) {
        clearOptionalPreferenceStorage();
      }
      window.dispatchEvent(new CustomEvent('osta:cookie-consent-changed', { detail: next }));
    }
  }, []);

  const acceptAll = useCallback(() => {
    persistConsent({
      necessary: true,
      preferences: true,
      thirdPartyMaps: true,
      updatedAt: new Date().toISOString(),
    });
  }, [persistConsent]);

  const rejectOptional = useCallback(() => {
    persistConsent({
      necessary: true,
      preferences: false,
      thirdPartyMaps: false,
      updatedAt: new Date().toISOString(),
    });
  }, [persistConsent]);

  const savePreferences = useCallback(
    (partial: Partial<Pick<CookiePreferences, 'preferences' | 'thirdPartyMaps'>>) => {
      persistConsent({
        necessary: true,
        preferences: partial.preferences ?? consent.preferences,
        thirdPartyMaps: partial.thirdPartyMaps ?? consent.thirdPartyMaps,
        updatedAt: new Date().toISOString(),
      });
    },
    [consent.preferences, consent.thirdPartyMaps, persistConsent]
  );

  const openPreferences = useCallback(() => setIsModalOpen(true), []);
  const closePreferences = useCallback(() => setIsModalOpen(false), []);

  const value = useMemo(
    () => ({
      consent,
      hasResponded,
      hydrated,
      isModalOpen,
      openPreferences,
      closePreferences,
      acceptAll,
      rejectOptional,
      savePreferences,
    }),
    [consent, hasResponded, hydrated, isModalOpen, openPreferences, closePreferences, acceptAll, rejectOptional, savePreferences]
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within a CookieConsentProvider');
  }
  return ctx;
}
