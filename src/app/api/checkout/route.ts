import { NextResponse } from 'next/server';
import { z } from 'zod';
import { siteOrigin } from '@/lib/siteOrigin';
import { CARD_GIVING_PAUSED } from '@/lib/givingFallback';

const checkoutSchema = z.object({
  amount: z.coerce.number().int().min(1).max(1_000_000),
  frequency: z.enum(['oneTime', 'monthly', 'annual']),
  currency: z.literal('eur').default('eur'),
  locale: z.enum(['en', 'pt', 'it', 'es']).optional()
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Validation failed.' }, { status: 422 });
  }

  // Card giving is paused (see src/lib/givingFallback.ts): answer like an
  // unconfigured provider so any form shows the friendly "contact us" message.
  if (CARD_GIVING_PAUSED) {
    return NextResponse.json({ ok: false, configured: false }, { status: 200 });
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  // Graceful degradation: if Stripe isn't configured yet, tell the client so it
  // can show a friendly message instead of failing hard.
  if (!secret) {
    return NextResponse.json({ ok: false, configured: false }, { status: 200 });
  }

  const { amount, frequency, currency, locale } = parsed.data;

  const prefix = locale && locale !== 'en' ? `/${locale}` : '';

  try {
    const origin = siteOrigin();
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(secret);

    const isRecurring = frequency !== 'oneTime';
    const productName =
      frequency === 'monthly'
        ? 'Monthly donation'
        : frequency === 'annual'
          ? 'Annual donation'
          : 'Donation';

    const session = await stripe.checkout.sessions.create({
      mode: isRecurring ? 'subscription' : 'payment',
      // Ensure one-time gifts can be found in the donor portal as well.
      ...(!isRecurring ? { customer_creation: 'always' as const } : {}),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: amount * 100,
            product_data: { name: `Esposito–Dossantos Foundation — ${productName}` },
            ...(isRecurring
              ? { recurring: { interval: frequency === 'monthly' ? 'month' : 'year' } }
              : {})
          }
        }
      ],
      submit_type: isRecurring ? undefined : 'donate',
      success_url: `${origin}${prefix}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${prefix}/donate`
    });

    return NextResponse.json({ ok: true, url: session.url });
  } catch {
    return NextResponse.json({ ok: false, error: 'Could not start checkout.' }, { status: 500 });
  }
}
