import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/leads';
import { captureLead, captured } from '@/lib/captureLead';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Validation failed.', issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const result = await captureLead(
    {
      source: 'newsletter',
      category: parsed.data.interest || 'general',
      data: parsed.data,
      receivedAt: new Date().toISOString()
    },
    { subject: `New newsletter sign-up — ${parsed.data.name}`, title: 'New newsletter sign-up' }
  );
  if (!captured(result)) {
    return NextResponse.json({ ok: false, error: 'Could not process request.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
