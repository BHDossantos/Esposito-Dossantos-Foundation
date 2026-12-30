'use client';

import { useLocale } from 'next-intl';
import { FALLBACK_EMAIL, fallbackCopy, fallbackMailto } from '@/lib/formFallback';

// Shown under a form's error message: a way to reach the team that doesn't
// depend on the form's backend being up.
export default function FormErrorFallback({ formName }: { formName?: string }) {
  const locale = useLocale();
  const { lead } = fallbackCopy(locale);
  return (
    <p className="mt-2 text-sm text-navy/80" data-testid="form-error-fallback">
      {lead}{' '}
      <a href={fallbackMailto(locale, formName)} className="font-medium text-champagne-dark underline">
        {FALLBACK_EMAIL}
      </a>
    </p>
  );
}
