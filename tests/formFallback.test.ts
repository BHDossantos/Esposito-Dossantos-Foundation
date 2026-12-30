import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { locales } from '@/i18n/routing';
import { FALLBACK_COPY, FALLBACK_EMAIL, fallbackCopy, fallbackMailto } from '@/lib/formFallback';

const state = vi.hoisted(() => ({ locale: 'en' }));
vi.mock('next-intl', () => ({ useLocale: () => state.locale }));

describe('form error fallback', () => {
  it('has copy for every site locale', () => {
    for (const locale of locales) {
      expect(FALLBACK_COPY[locale].lead.length).toBeGreaterThan(10);
      expect(FALLBACK_COPY[locale].subject.length).toBeGreaterThan(3);
    }
  });

  it('falls back to English for an unknown locale', () => {
    expect(fallbackCopy('de')).toEqual(FALLBACK_COPY.en);
  });

  it('builds a mailto link to the public inbox with an encoded subject naming the form', () => {
    const href = fallbackMailto('it', 'RSVP');
    expect(href.startsWith(`mailto:${FALLBACK_EMAIL}?subject=`)).toBe(true);
    expect(decodeURIComponent(href.split('subject=')[1])).toBe('Messaggio dal sito (RSVP)');
  });

  it('renders the localized sentence and the email link', async () => {
    state.locale = 'es';
    const { default: FormErrorFallback } = await import('@/components/forms/FormErrorFallback');
    const html = renderToStaticMarkup(createElement(FormErrorFallback, { formName: 'Contact' }));
    expect(html).toContain(FALLBACK_COPY.es.lead);
    expect(html).toContain(`href="mailto:${FALLBACK_EMAIL}?subject=`);
    expect(html).toContain(`>${FALLBACK_EMAIL}</a>`);
  });

  it('is shown by every form whose error message only says "try again"', () => {
    for (const form of ['ContactForm', 'RsvpForm', 'NewsletterForm', 'ApplicationForm']) {
      const src = readFileSync(`src/components/forms/${form}.tsx`, 'utf8');
      const errorBlock = src.slice(src.indexOf("status === 'error' ?"));
      expect(errorBlock.indexOf('<FormErrorFallback')).toBeGreaterThan(-1);
      expect(errorBlock.indexOf('<FormErrorFallback')).toBeLessThan(errorBlock.indexOf(') : null}'));
    }
  });
});
