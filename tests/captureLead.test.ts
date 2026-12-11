import { describe, it, expect, vi, beforeEach } from 'vitest';

const recordLead = vi.fn();
const notifyTeam = vi.fn();

vi.mock('@/lib/leads', () => ({ recordLead: (...a: unknown[]) => recordLead(...a) }));
vi.mock('@/lib/email', () => ({
  notifyTeam: (...a: unknown[]) => notifyTeam(...a),
  submissionHtml: (title: string, fields: Record<string, unknown>) => `${title}|${JSON.stringify(fields)}`
}));

const { captureLead, captured } = await import('@/lib/captureLead');

const lead = {
  source: 'contact' as const,
  category: 'general',
  data: { name: 'Ana', email: 'ana@example.com', message: 'Ciao', company: '' },
  receivedAt: '2026-12-11T12:00:00.000Z'
};
const notice = { subject: 'New contact message — Ana', title: 'New contact message' };

beforeEach(() => {
  recordLead.mockReset();
  notifyTeam.mockReset();
});

describe('captureLead', () => {
  it('stores the lead and emails the team a copy', async () => {
    recordLead.mockResolvedValue(undefined);
    notifyTeam.mockResolvedValue(true);
    const r = await captureLead(lead, notice);
    expect(r).toEqual({ stored: true, emailed: true });
    expect(captured(r)).toBe(true);
    expect(notifyTeam).toHaveBeenCalledWith('New contact message — Ana', expect.stringContaining('ana@example.com'));
  });

  it('still captures the lead by email when the database is down, and says so', async () => {
    recordLead.mockRejectedValue(new Error('Submission storage unavailable'));
    notifyTeam.mockResolvedValue(true);
    const r = await captureLead(lead, notice);
    expect(r).toEqual({ stored: false, emailed: true });
    expect(captured(r)).toBe(true);
    expect(notifyTeam.mock.calls[0][0]).toBe('[Not saved] New contact message — Ana');
    expect(notifyTeam.mock.calls[0][1]).toContain('not saved in the database');
  });

  it('fails when neither the database nor email worked', async () => {
    recordLead.mockRejectedValue(new Error('down'));
    notifyTeam.mockResolvedValue(false);
    const r = await captureLead(lead, notice);
    expect(captured(r)).toBe(false);
  });

  it('keeps storage success when email throws', async () => {
    recordLead.mockResolvedValue(undefined);
    notifyTeam.mockRejectedValue(new Error('network'));
    const r = await captureLead(lead, notice);
    expect(r).toEqual({ stored: true, emailed: false });
    expect(captured(r)).toBe(true);
  });

  it('leaves the honeypot field out of the team copy', async () => {
    recordLead.mockResolvedValue(undefined);
    notifyTeam.mockResolvedValue(true);
    await captureLead(lead, notice);
    expect(notifyTeam.mock.calls[0][1]).not.toContain('company');
  });
});
