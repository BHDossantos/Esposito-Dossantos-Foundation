import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

/**
 * Title for link previews (Open Graph / Twitter): the page title plus the
 * Foundation's name, matching the browser-tab title template in the layout.
 * Previews don't get that template, so without this a shared link reads just
 * "Contact".
 */
export async function shareTitle(locale: string, title: string): Promise<string> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  return `${title} · ${t('siteName')}`;
}

// Helper to build per-page metadata from the `pageMeta` namespace.
// Each page passes its key (e.g. "mission") to resolve title + description.
export async function buildPageMetadata(
  locale: string,
  key: string
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'pageMeta' });
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const social = await shareTitle(locale, title);

  return {
    title,
    description,
    openGraph: { title: social, description },
    twitter: { title: social, description }
  };
}
