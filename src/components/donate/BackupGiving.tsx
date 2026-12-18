import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { backupGiving } from '@/lib/givingFallback';

const CONTACT_EMAIL = 'info@espositodossantosfoundation.org';

// The same representative unit costs shown on the home page donate section.
const IMPACT_POINTS = ['materials', 'mentorship', 'music', 'student'] as const;

// Shown on /donate in place of the card form while card giving is paused.
// showImpact adds the "what a gift does" list next to the button (used on
// /donate; the home page already lists these points beside the panel).
export default function BackupGiving({ showImpact = false }: { showImpact?: boolean }) {
  const t = useTranslations('donate.backup');
  const tImpact = useTranslations('donate.form.impact');
  const tPoints = useTranslations('home.donate.points');
  const tAllocation = useTranslations('impact.allocation');
  const { stripeLinkUrl, paypalUrl, bank } = backupGiving();
  const hasOption = Boolean(stripeLinkUrl || paypalUrl || bank);

  return (
    <div className="rounded-2xl border border-navy/10 bg-warmwhite p-6 shadow-sm sm:p-8" role="region" aria-labelledby="backup-giving-title">
      <h3 id="backup-giving-title" className="text-xl">{stripeLinkUrl ? t('online.title') : t('title')}</h3>
      <p className="mt-3 text-softgray">{stripeLinkUrl ? t('online.body') : t('body')}</p>

      {stripeLinkUrl ? (
        <div className="mt-6">
          <a href={stripeLinkUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full text-center">
            {t('online.button')}
          </a>
        </div>
      ) : null}

      {showImpact ? (
        <div className="mt-6 rounded-xl border border-navy/10 bg-ivory p-5">
          <p className="text-xs font-semibold uppercase tracking-widest2 text-champagne-dark">{tImpact('title')}</p>
          <ul className="mt-3 space-y-2">
            {IMPACT_POINTS.map((k) => (
              <li key={k} className="flex items-start gap-3 text-sm text-navy">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-champagne/20 text-xs font-semibold text-champagne-dark" aria-hidden="true">
                  ✓
                </span>
                <span>{tPoints(k)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-softgray">{tImpact('note')}</p>
        </div>
      ) : null}

      {paypalUrl ? (
        <div className="mt-6">
          <a href={paypalUrl} target="_blank" rel="noopener noreferrer" className={`${stripeLinkUrl ? 'btn-secondary' : 'btn-primary'} w-full text-center`}>
            {t('paypal')}
          </a>
        </div>
      ) : null}

      {bank ? (
        <div className="mt-6 rounded-xl border border-champagne/30 bg-champagne/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest2 text-champagne-dark">{t('bank.title')}</p>
          <dl className="mt-3 space-y-2 text-sm text-navy">
            <div><dt className="text-softgray">{t('bank.accountName')}</dt><dd className="font-medium">{bank.accountName}</dd></div>
            <div><dt className="text-softgray">IBAN</dt><dd className="font-mono font-medium break-all">{bank.iban}</dd></div>
            {bank.bic ? (<div><dt className="text-softgray">BIC / SWIFT</dt><dd className="font-mono font-medium">{bank.bic}</dd></div>) : null}
            {bank.bankName ? (<div><dt className="text-softgray">{t('bank.bankName')}</dt><dd className="font-medium">{bank.bankName}</dd></div>) : null}
            <div><dt className="text-softgray">{t('bank.reference')}</dt><dd className="font-medium">{t('bank.referenceValue')}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-softgray">{t('bank.receipt', { email: CONTACT_EMAIL })}</p>
        </div>
      ) : null}

      <p className="mt-6 text-sm">
        <Link href="/transparency" className="font-medium text-champagne-dark underline">
          {tAllocation('title')} →
        </Link>
      </p>

      <p className="mt-4 text-sm text-navy/80">
        {hasOption ? t('contactAlso') : t('contactOnly')}{' '}
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t('mailSubject'))}`} className="font-medium text-champagne-dark underline">
          {CONTACT_EMAIL}
        </a>
      </p>
      <p className="mt-3 text-xs text-softgray">{t('thanks')}</p>
    </div>
  );
}
