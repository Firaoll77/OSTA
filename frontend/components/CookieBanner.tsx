'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCookieConsent } from '@/lib/cookie-consent';
import { useLanguage } from '@/lib/language-context';

export default function CookieBanner() {
  const { t } = useLanguage();
  const {
    consent,
    hasResponded,
    hydrated,
    isModalOpen,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectOptional,
    savePreferences,
  } = useCookieConsent();

  const [prefToggle, setPrefToggle] = useState(consent.preferences);
  const [mapsToggle, setMapsToggle] = useState(consent.thirdPartyMaps);

  useEffect(() => {
    setPrefToggle(consent.preferences);
    setMapsToggle(consent.thirdPartyMaps);
  }, [consent.preferences, consent.thirdPartyMaps, isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePreferences();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closePreferences]);

  if (!hydrated) return null;

  return (
    <>
      {!hasResponded && !isModalOpen && (
        <aside
          aria-label="Cookie consent"
          className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-3xl rounded-lg border border-border bg-card p-4 sm:bottom-4 sm:left-4 sm:right-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-1 text-sm">
              <h2 className="text-base font-medium text-foreground [text-wrap:balance]">
                {t('cookieSettingsTitle')}
              </h2>
              <p className="text-xs leading-snug text-muted-foreground [text-wrap:pretty] sm:text-sm">
                {t('cookieBannerPrefix')}{' '}
                <Link href="/privacy" className="text-foreground underline underline-offset-4 hover:text-primary">
                  {t('privacyPolicy')}
                </Link>{' '}
                {t('cookieBannerAnd')}{' '}
                <Link href="/terms" className="text-foreground underline underline-offset-4 hover:text-primary">
                  {t('termsAndConditions')}
                </Link>
                .
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={openPreferences}
                className="inline-flex min-h-[40px] w-fit items-center justify-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:min-h-[44px] sm:px-4 sm:py-2 sm:text-sm"
              >
                {t('customize')}
              </button>
              <button
                type="button"
                onClick={rejectOptional}
                className="inline-flex min-h-[40px] w-fit items-center justify-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:min-h-[44px] sm:px-4 sm:py-2 sm:text-sm"
              >
                {t('essentialOnly')}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="inline-flex min-h-[40px] w-fit items-center justify-center rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover sm:min-h-[44px] sm:px-5 sm:py-2 sm:text-sm"
              >
                {t('acceptAll')}
              </button>
            </div>
          </div>
        </aside>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1D1F]/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
        >
          <div className="w-full max-w-xl rounded-lg border border-border bg-card p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 id="cookie-modal-title" className="text-lg font-medium text-foreground [text-wrap:balance]">
                  {t('cookieModalTitle')}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground [text-wrap:pretty]">
                  {t('cookieModalSubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={closePreferences}
                aria-label={t('close')}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="divide-y divide-border py-1">
              <div className="flex items-center justify-between gap-4 py-4">
                <div className="pr-2">
                  <div className="text-sm font-medium text-foreground">{t('strictlyNecessary')}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground [text-wrap:pretty]">
                    {t('strictlyNecessaryDesc')}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#EDBF9B]">
                  {t('activeStatus')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div className="pr-2">
                  <div id="pref-label" className="text-sm font-medium text-foreground">
                    {t('languagePreferences')}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground [text-wrap:pretty]">
                    {t('languagePreferencesDesc')}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefToggle}
                  aria-labelledby="pref-label"
                  onClick={() => setPrefToggle((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    prefToggle
                      ? 'border-primary bg-primary'
                      : 'border-border bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full transition-transform ${
                      prefToggle
                        ? 'translate-x-5 bg-primary-foreground'
                        : 'translate-x-1 bg-muted-foreground'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div className="pr-2">
                  <div id="maps-label" className="text-sm font-medium text-foreground">
                    {t('thirdPartyMaps')}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground [text-wrap:pretty]">
                    {t('thirdPartyMapsDesc')}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={mapsToggle}
                  aria-labelledby="maps-label"
                  onClick={() => setMapsToggle((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                    mapsToggle
                      ? 'border-primary bg-primary'
                      : 'border-border bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full transition-transform ${
                      mapsToggle
                        ? 'translate-x-5 bg-primary-foreground'
                        : 'translate-x-1 bg-muted-foreground'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                onClick={rejectOptional}
                className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {t('essentialOnly')}
              </button>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    savePreferences({
                      preferences: prefToggle,
                      thirdPartyMaps: mapsToggle,
                    })
                  }
                  className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {t('savePreferences')}
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  {t('acceptAll')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
