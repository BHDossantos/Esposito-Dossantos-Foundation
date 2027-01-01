import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getSocialLinks } from '@/lib/social';
import { socialIcons } from '@/components/Icons';

export default async function Footer() {
  const t = await getTranslations('footer');
  const tn = await getTranslations('nav');

  const year = new Date().getUTCFullYear();
  const socialLinks = getSocialLinks();

  const columns = [
    {
      title: t('exploreTitle'),
      links: [
        { label: tn('mission'), href: '/mission' },
        { label: tn('programs'), href: '/programs' },
        { label: tn('impact'), href: '/impact' },
        { label: t('transparency'), href: '/transparency' },
        { label: tn('events'), href: '/events' },
        { label: tn('blog'), href: '/blog' }
      ]
    },
    {
      title: t('getInvolvedTitle'),
      links: [
        { label: tn('donate'), href: '/donate' },
        { label: t('sponsorChild'), href: '/sponsor' },
        { label: tn('audition'), href: '/audition' },
        { label: t('apply'), href: '/apply' },
        { label: tn('partners'), href: '/partners' },
        { label: t('volunteer'), href: '/volunteer' },
        { label: t('chapters'), href: '/chapters' },
        { label: t('portal'), href: '/portal' },
        { label: t('sponsors'), href: '/sponsors' },
        { label: t('faq'), href: '/faq' },
        { label: tn('contact'), href: '/contact' }
      ]
    },
    {
      title: t('legalTitle'),
      links: [
        { label: t('privacy'), href: '/privacy' },
        { label: t('terms'), href: '/terms' },
        { label: t('cookies'), href: '/cookies' },
        { label: tn('about'), href: '/about' },
        { label: t('press'), href: '/press' },
        { label: t('accessibility'), href: '/accessibility' }
      ]
    }
  ];

  return (
    <footer className="bg-navy-900 text-ivory">
      <div className="container-px py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-serif text-2xl font-semibold">
              Esposito<span className="text-champagne">–</span>Dossantos
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-widest2 text-champagne">
              {tn('foundationLabel')}
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/70">
              {t('tagline')}
            </p>
            <p className="mt-6 text-sm text-ivory/60">{t('address')}</p>
            <a
              href="mailto:info@espositodossantosfoundation.org"
              className="mt-2 inline-block text-sm text-champagne-light hover:text-champagne"
            >
              info@espositodossantosfoundation.org
            </a>

            {socialLinks.length > 0 ? (
              <ul className="mt-6 flex items-center gap-3">
                {socialLinks.map((link) => {
                  const Icon = socialIcons[link.key];
                  return (
                    <li key={link.key}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15
                          text-ivory/70 transition hover:border-champagne hover:text-champagne"
                      >
                        {Icon ? <Icon width={18} height={18} /> : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-widest2 text-champagne">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label + link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ivory/75 transition-colors hover:text-champagne-light"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest2 text-champagne">
              {t('newsletterTitle')}
            </h3>
            <p className="mt-5 text-sm text-ivory/70">{t('newsletterCopy')}</p>
            <Link href="/#newsletter" className="mt-4 inline-block text-sm font-semibold text-champagne-light hover:text-champagne">
              {t('joinCta')} →
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Esposito–Dossantos Foundation. {t('rights')}
          </p>
          <p>{t('registration')}</p>
        </div>
      </div>
    </footer>
  );
}
