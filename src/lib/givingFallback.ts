// Giving Tuesday 2026 backup donate path.
//
// Card, Apple Pay and Google Pay checkout runs through Stripe, which has the
// Foundation account on hold until its verification is complete. While
// CARD_GIVING_PAUSED is true the donate page hides the card form and shows the
// backup options below instead. Set it back to false (and redeploy) once the
// Stripe dashboard shows the account can take payments again.
export const CARD_GIVING_PAUSED = true;

// ─────────────────────────────────────────────────────────────
// BANK DETAILS AND PAYPAL: BRUNO TO FILL IN, in Vercel → Settings →
// Environment Variables (Production), then redeploy. Do not commit them here.
//
//   NEXT_PUBLIC_STRIPE_DONATE_LINK_URL    a Stripe Payment Link from the LIVE Stripe
//                                         dashboard (https://buy.stripe.com/...)
//   NEXT_PUBLIC_PAYPAL_DONATE_URL         the Foundation's own PayPal donate link
//   NEXT_PUBLIC_DONATION_BANK_ACCOUNT_NAME  account holder (the Foundation)
//   NEXT_PUBLIC_DONATION_BANK_IBAN          IBAN
//   NEXT_PUBLIC_DONATION_BANK_BIC           BIC / SWIFT
//   NEXT_PUBLIC_DONATION_BANK_NAME          bank name
//
// Each block stays hidden until its values are set, so nothing half-filled
// is ever shown to donors.
// ─────────────────────────────────────────────────────────────

const clean = (v: string | undefined) => (v ?? '').trim();

function paypalUrl(): string | null {
  const raw = clean(process.env.NEXT_PUBLIC_PAYPAL_DONATE_URL);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const okHost = url.hostname === 'www.paypal.com' || url.hostname === 'paypal.com' || url.hostname === 'paypal.me';
    return url.protocol === 'https:' && okHost ? url.toString() : null;
  } catch {
    return null;
  }
}

// Stripe Payment Link (hosted by Stripe, made in the live dashboard). Lets
// card / Apple Pay / Google Pay gifts go through without the site's own
// checkout, whose keys may point at a test account.
function stripeLinkUrl(): string | null {
  const raw = clean(process.env.NEXT_PUBLIC_STRIPE_DONATE_LINK_URL);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const okHost = url.hostname === 'buy.stripe.com' || url.hostname === 'donate.stripe.com';
    return url.protocol === 'https:' && okHost ? url.toString() : null;
  } catch {
    return null;
  }
}

export type BankDetails = { accountName: string; iban: string; bic: string; bankName: string };

function bankDetails(): BankDetails | null {
  const details = {
    accountName: clean(process.env.NEXT_PUBLIC_DONATION_BANK_ACCOUNT_NAME),
    iban: clean(process.env.NEXT_PUBLIC_DONATION_BANK_IBAN),
    bic: clean(process.env.NEXT_PUBLIC_DONATION_BANK_BIC),
    bankName: clean(process.env.NEXT_PUBLIC_DONATION_BANK_NAME)
  };
  return details.accountName && details.iban ? details : null;
}

export function backupGiving() {
  return { stripeLinkUrl: stripeLinkUrl(), paypalUrl: paypalUrl(), bank: bankDetails() };
}
