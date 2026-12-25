import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe2, HeartHandshake, Instagram, Mail, MapPin, ShieldCheck } from 'lucide-react';
import MittiMartLogo from './MittiMartLogo';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand Column */}
          <div className="space-y-3">
            <MittiMartLogo size="sm" showText showTagline />
            <p className="max-w-xs text-sm leading-relaxed text-ink-600">
              {t('brandTagline')} Connecting local artisans, farmers, and neighborhood shops directly
              with nearby customers.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              <MapPin className="h-3.5 w-3.5" />
              Kopargaon, Maharashtra • Zero Middlemen
            </div>
          </div>

          {/* Marketplace Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink-900">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>
                <Link to="/explore" className="transition hover:text-brand-600">
                  {t('nav.explore')} Nearby Shops
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-brand-600">
                  {t('nav.cart')}
                </Link>
              </li>
              <li>
                <Link to="/orders" className="transition hover:text-brand-600">
                  {t('nav.orders')}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="inline-flex items-center gap-1.5 transition hover:text-brand-600">
                  <Globe2 className="h-3.5 w-3.5 text-brand-600" />
                  {t('nav.profile')} & Language
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Trust */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink-900">
              Artisans & Community
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-600">
              <li>
                <Link to="/register" className="transition hover:text-brand-600">
                  {t('hero.sellBtn')}
                </Link>
              </li>
              <li>
                <Link to="/seller" className="transition hover:text-brand-600">
                  {t('nav.seller')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-brand-600">
                  {t('nav.about')} MITTI MART
                </Link>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-600">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
                Verified Local Sellers
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-gold-50 px-2.5 py-1 text-gold-600">
                <HeartHandshake className="h-3.5 w-3.5" />
                Direct Artisan Pay
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-ink-600 md:flex-row">
          <p>© {new Date().getFullYear()} MITTI MART • Where Local Roots Meet Digital Routes.</p>
          <p className="font-medium text-brand-700">Built for Local Artisans & Community Shops</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span>Developer:</span>
            <a
              href="https://www.linkedin.com/in/rihan-pathan-959782403/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-brand-700 transition hover:text-brand-600 hover:underline"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 fill-current"
              >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              LinkedIn
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="https://www.instagram.com/rihan_can_build/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-brand-700 transition hover:text-brand-600 hover:underline"
            >
              <Instagram className="h-3.5 w-3.5 shrink-0" />
              rihan_can_build
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="mailto:rp3948430@gmail.com"
              className="inline-flex items-center gap-1 font-medium text-brand-700 transition hover:text-brand-600 hover:underline"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              rp3948430@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}