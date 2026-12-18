import { locales } from '@/i18n/routing';

// In the iPhone and Android apps, giving happens on the website in the phone's
// browser, not inside the app. Apple only allows in-app donations for approved
// nonprofits (App Review Guideline 3.2.1(vi)); until the Foundation has that
// approval, every link to a donate page opens outside the app.
const donatePath = new RegExp(`^(?:/(?:${locales.join('|')}))?/donate(?:/.*)?$`);

/** The absolute URL to open in the system browser, or null if this link should stay in the app. */
export function externalDonateUrl(href: string, appOrigin: string): string | null {
  let url: URL;
  try {
    url = new URL(href, appOrigin);
  } catch {
    return null;
  }
  if (url.origin !== new URL(appOrigin).origin) return null;
  if (!donatePath.test(url.pathname)) return null;
  // The thank-you page after Stripe is not a giving page; let it load normally.
  if (/\/donate\/thank-you\/?$/.test(url.pathname)) return null;
  return url.href;
}
