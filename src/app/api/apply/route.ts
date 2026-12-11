import { NextResponse } from 'next/server';
import { studentApplicationSchema } from '@/lib/leads';
import { captureLead, captured } from '@/lib/captureLead';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = studentApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Validation failed.', issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  // Honeypot tripped — silently succeed.
  if (parsed.data.company) {
    return NextResponse.json({ ok: true });
  }

  const data = { ...parsed.data };
  delete (data as { company?: string }).company;

  const result = await captureLead(
    {
      source: 'studentApplication',
      category: 'student',
      data,
      receivedAt: new Date().toISOString()
    },
    {
      subject: `New support application — ${data.firstName} ${data.lastName}`,
      title: 'New support application',
      fields: {
        Name: `${data.firstName} ${data.lastName}`,
        Email: data.email,
        Age: data.age,
        Location: data.address,
        'Heard about us': data.referral,
        'Help needed': data.need,
        Situation: data.situation,
        Motivation: data.motivation,
        'How we can help': data.help
      }
    }
  );
  if (!captured(result)) {
    return NextResponse.json({ ok: false, error: 'Could not process request.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
