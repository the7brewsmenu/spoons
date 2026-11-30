'use client';

import { useEffect } from 'react';

/**
 * Adds the `reveal-ready` class to <html> after hydration so that
 * scroll-driven `.reveal` animations only fire for real users, not
 * search engine crawlers or bots that don't scroll.
 */
export function RevealReady() {
  useEffect(() => {
    document.documentElement.classList.add('reveal-ready');
  }, []);
  return null;
}
