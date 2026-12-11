import { recordLead, type Lead } from './leads';
import { notifyTeam, submissionHtml } from './email';

export type LeadNotice = {
  subject: string;
  title: string;
  fields?: Record<string, unknown>;
};

export type CaptureResult = { stored: boolean; emailed: boolean };

// Save a form submission and send the team an email copy of it.
//
// The database (Supabase) has paused for inactivity more than once, and every
// public form used to fail with it. The team copy is now sent for every form,
// and a submission counts as captured when either the database saved it or
// the team copy was accepted by the mail service, so a paused database no
// longer loses a visitor's message. When neither works, the route still
// returns an error and the form keeps the visitor's input.
export async function captureLead(lead: Lead, notice: LeadNotice): Promise<CaptureResult> {
  let stored = false;
  try {
    await recordLead(lead);
    stored = true;
  } catch {
    stored = false;
  }

  let emailed = false;
  try {
    const fields = notice.fields ?? leadFields(lead);
    const title = stored ? notice.title : `${notice.title} (not saved in the database)`;
    emailed = await notifyTeam(stored ? notice.subject : `[Not saved] ${notice.subject}`, submissionHtml(title, fields));
  } catch {
    emailed = false;
  }

  return { stored, emailed };
}

export function captured(result: CaptureResult): boolean {
  return result.stored || result.emailed;
}

function leadFields(lead: Lead): Record<string, unknown> {
  const fields: Record<string, unknown> = { Form: lead.source, Category: lead.category };
  for (const [key, value] of Object.entries(lead.data)) {
    if (key === 'company') continue; // honeypot field
    fields[key] = value;
  }
  fields['Received'] = lead.receivedAt;
  return fields;
}
