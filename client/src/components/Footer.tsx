import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe2, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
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
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-ink-600 sm:flex-row">
          <p>© {new Date().getFullYear()} MITTI MART • Where Local Roots Meet Digital Routes.</p>
          <p className="font-medium text-brand-700">Built for Local Artisans & Community Shops</p>
        </div>
      </div>
    </footer>
  );
}