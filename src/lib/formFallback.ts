// What a visitor can do when a form can't be sent (for example while the
// database is paused). "Try again" alone doesn't help then, so every form
// error also offers the Foundation's public inbox, already listed in the
// footer. Kept here, not in messages/*.json, so it doesn't touch the
// translation files that other open changes edit.

export const FALLBACK_EMAIL = 'info@espositodossantosfoundation.org';

export type FallbackLocale = 'en' | 'pt' | 'it' | 'es';

type FallbackCopy = {
  /** Sentence shown before the email address. */
  lead: string;
  /** Subject line pre-filled in the visitor's mail app. */
  subject: string;
};

export const FALLBACK_COPY: Record<FallbackLocale, FallbackCopy> = {
  en: {
    lead: 'If it still doesn’t go through, email us and we’ll reply:',
    subject: 'Message from the website'
  },
  pt: {
    lead: 'Se ainda não funcionar, escreva-nos e responderemos:',
    subject: 'Mensagem do site'
  },
  it: {
    lead: 'Se ancora non funziona, scrivici e ti risponderemo:',
    subject: 'Messaggio dal sito'
  },
  es: {
    lead: 'Si sigue sin enviarse, escríbenos y te responderemos:',
    subject: 'Mensaje desde la web'
  }
};

export function fallbackCopy(locale: string): FallbackCopy {
  return FALLBACK_COPY[(locale in FALLBACK_COPY ? locale : 'en') as FallbackLocale];
}

/** mailto: link with a subject naming the form, so the team can sort it. */
export function fallbackMailto(locale: string, formName?: string): string {
  const { subject } = fallbackCopy(locale);
  const full = formName ? `${subject} (${formName})` : subject;
  return `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(full)}`;
}
