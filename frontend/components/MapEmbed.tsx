'use client';

import { useCookieConsent } from '@/lib/cookie-consent';
import { useLanguage } from '@/lib/language-context';

interface MapEmbedProps {
  className?: string;
}

const GOOGLE_MAPS_EMBED_URL =
  'https://www.google.com/maps?q=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa&output=embed';
const GOOGLE_MAPS_EXTERNAL_URL =
  'https://www.google.com/maps/search/?api=1&query=Oromia+Science+and+Technology+Authority,+Nifas+Silk-Lafto,+Addis+Ababa';

export default function MapEmbed({ className = 'min-h-[16rem] w-full' }: MapEmbedProps) {
  const { t } = useLanguage();
  const { consent, savePreferences, openPreferences } = useCookieConsent();

  if (consent.thirdPartyMaps) {
    return (
      <div className={`overflow-hidden rounded-lg border border-border bg-muted ${className}`}>
        <iframe
          aria-label="Oromia Science and Technology Authority Location"
          src={GOOGLE_MAPS_EMBED_URL}
          className="h-full min-h-[16rem] w-full border-0 grayscale contrast-[1.08]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col justify-between rounded-lg border border-border bg-muted/50 p-6 ${className}`}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">
          {t('mapAddressFull')}
        </p>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
          {t('mapBlockedDesc')}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => savePreferences({ thirdPartyMaps: true })}
          className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          {t('loadInteractiveMap')}
        </button>
        <a
          href={GOOGLE_MAPS_EXTERNAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          {t('openInGoogleMaps')} ↗
        </a>
        <button
          type="button"
          onClick={openPreferences}
          className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {t('cookieSettingsLink')}
        </button>
      </div>
    </div>
  );
}
