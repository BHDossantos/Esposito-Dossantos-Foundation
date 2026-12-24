import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contactIntent } from '../src/lib/contactIntent';

// Static link contract: no browser, form submission, or provider access.
const source = readFileSync(new URL('../src/components/sections/SponsorshipTiers.tsx', import.meta.url), 'utf8');

describe('corporate sponsorship inquiry', () => {
  it('preserves partnership intent rather than sending prospects to general inquiries', () => {
    const href = source.match(/<Link href="([^"]+)"[^>]*>\s*\{t\('cta'\)\}/)?.[1];
    expect(href).toBe('/contact?type=partnership');
    expect(contactIntent(new URL(href!, 'https://example.org').searchParams.get('type'))).toBe('partnership');
  });
  it('does not present a tier as most popular without supporting data', () => {
    expect(source).not.toContain("t('popular')");
  });
});
