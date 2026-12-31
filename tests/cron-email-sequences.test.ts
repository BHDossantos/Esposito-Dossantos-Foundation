import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  storeConfigured: vi.fn(),
  listLeads: vi.fn(),
  updateLeadFields: vi.fn()
}));
const mail = vi.hoisted(() => ({ emailConfigured: vi.fn(), sendEmail: vi.fn() }));

vi.mock('@/lib/leadStore', () => store);
vi.mock('@/lib/email', () => mail);
vi.mock('@/lib/sequences', () => ({
  SEQUENCES: { newsletter: [{ afterDays: 0, subject: 'Welcome' }, { afterDays: 1, subject: 'Day one' }] },
  stepHtml: () => '<p>step</p>'
}));

import { GET } from '@/app/api/cron/email-sequences/route';

const SECRET = 'test-cron-secret';
function req(token = SECRET) {
  return new Request('https://foundation.example/api/cron/email-sequences', {
    headers: { authorization: `Bearer ${token}` }
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('CRON_SECRET', SECRET);
  store.storeConfigured.mockReturnValue(true);
  store.listLeads.mockResolvedValue([]);
  store.updateLeadFields.mockResolvedValue(true);
  mail.emailConfigured.mockReturnValue(true);
  mail.sendEmail.mockResolvedValue(true);
});

describe('daily email-sequences job', () => {
  it('still reads the database once when email is off', async () => {
    mail.emailConfigured.mockReturnValue(false);
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(store.listLeads).toHaveBeenCalledTimes(1);
    expect(mail.sendEmail).not.toHaveBeenCalled();
    expect(await res.json()).toMatchObject({ ok: true, skipped: 'email not configured', sent: 0 });
  });

  it('returns 503 when the database read fails', async () => {
    store.listLeads.mockResolvedValue(null);
    const res = await GET(req());
    expect(res.status).toBe(503);
    expect(mail.sendEmail).not.toHaveBeenCalled();
  });

  it('rejects a wrong secret with 401 and touches nothing', async () => {
    const res = await GET(req('wrong'));
    expect(res.status).toBe(401);
    expect(store.listLeads).not.toHaveBeenCalled();
  });

  it('sends a due step once when email is on', async () => {
    const received = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    store.listLeads.mockResolvedValue([
      { id: 'lead-1', source: 'newsletter', data: { email: 'reader@example.com' }, received_at: received, sequence_step: 0 }
    ]);
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(mail.sendEmail).toHaveBeenCalledTimes(0);
    store.listLeads.mockResolvedValue([
      { id: 'lead-1', source: 'newsletter', data: { email: 'reader@example.com' }, received_at: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), sequence_step: 0 }
    ]);
    const res2 = await GET(req());
    expect(res2.status).toBe(200);
    expect(mail.sendEmail).toHaveBeenCalledTimes(1);
    expect(store.updateLeadFields).toHaveBeenCalledWith('lead-1', { sequence_step: 1 });
  });

  it('skips cleanly when the store is not configured', async () => {
    store.storeConfigured.mockReturnValue(false);
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(store.listLeads).not.toHaveBeenCalled();
  });
});
