'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Script from 'next/script';

const CONSENT_KEY = 'spoonsmenu_cookie_consent';
const CONSENT_EVENT = 'spoonsmenu-consent-change';
const AD_CLIENT = 'ca-pub-9766125201390520';

type ConsentValue = 'granted' | 'denied' | null;

function subscribeConsent(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getConsentSnapshot(): ConsentValue {
  const v = localStorage.getItem(CONSENT_KEY);
  if (v === 'granted' || v === 'denied') return v;
  return null;
}

function getServerConsentSnapshot(): ConsentValue | 'pending' {
  return 'pending';
}

/**
 * GDPR-compliant cookie consent banner + conditional AdSense loader.
 *
 * - Shows a banner on first visit with Accept / Reject choices.
 * - Stores the choice in localStorage (no cookie needed for the choice itself).
 * - Only loads the AdSense script after the user grants consent.
 * - Provides a way to change the choice later via a "Cookie settings" link.
 */
export function CookieConsent() {
  const consent = useSyncExternalStore<ConsentValue | 'pending'>(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot
  );

  const handleAccept = useCallback(() => {
    localStorage.setItem(CONSENT_KEY, 'granted');
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }, []);

  const handleReject = useCallback(() => {
    localStorage.setItem(CONSENT_KEY, 'denied');
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }, []);

  return (
    <>
      {/* Only load AdSense after consent is granted */}
      {consent === 'granted' && (
        <Script
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}

      {consent === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[9999] border-t border-line bg-white px-4 py-5 shadow-[0_-4px_24px_rgba(0,0,0,0.1)] sm:px-6"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl text-sm leading-relaxed text-ink/80">
              <p>
                We use cookies to keep this site running smoothly and to show ads via{' '}
                <strong>Google AdSense</strong>. Third-party vendors, including Google, use
                cookies to serve ads based on your prior visits. You can accept or reject
                non-essential cookies below.{' '}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-teal underline underline-offset-4"
                >
                  Privacy policy
                </Link>
              </p>
            </div>
            <div className="flex shrink-0 gap-3">
              <button
                onClick={handleReject}
                className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-cloud"
              >
                Reject
              </button>
              <button
                onClick={handleAccept}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Accept cookies
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Tiny link that re-opens the consent banner.
 * Drop this in the site footer so users can change their choice.
 */
export function CookieSettingsLink({ className = '' }: { className?: string }) {
  const handleClick = useCallback(() => {
    localStorage.removeItem(CONSENT_KEY);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }, []);

  return (
    <button
      onClick={handleClick}
      className={`text-sm transition-colors hover:text-white ${className}`}
    >
      Cookie settings
    </button>
  );
}
