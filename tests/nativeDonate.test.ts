import { describe, expect, it } from 'vitest';
import { externalDonateUrl } from '@/lib/nativeDonate';

const app = 'https://espositodossantosfoundation.org';

describe('donate links in the native app', () => {
  it('sends every donate page to the phone browser', () => {
    for (const href of ['/donate', '/en/donate', '/it/donate', '/pt/donate?amount=50', `${app}/es/donate`]) {
      expect(externalDonateUrl(href, app)).toBe(new URL(href, app).href);
    }
  });

  it('keeps other pages, the thank-you page and other sites in the app', () => {
    for (const href of ['/', '/en/programs', '/en/donate/thank-you', '/en/donations-report', 'https://example.org/donate', '#donate', 'mailto:a@b.c']) {
      expect(externalDonateUrl(href, app)).toBeNull();
    }
  });
});
