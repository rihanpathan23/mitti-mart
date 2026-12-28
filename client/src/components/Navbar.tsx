import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Compass,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserCircle2,
  X,
} from 'lucide-react';
import MittiMartLogo from './MittiMartLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const isSeller = user?.role === 'SUPPLIER' || user?.role === 'ADMIN';
  const isAdmin = user?.role === 'ADMIN';

  const openLogoutModal = () => {
    setMobileOpen(false);
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-ink-600 hover:bg-slate-100 hover:text-ink-900'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-[5rem] max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex shrink-0 flex-col items-start leading-tight"
          >
            <MittiMartLogo size="lg" showText />
            <span className="mt-0.5 text-xs font-extrabold tracking-wide text-brand-700 sm:text-sm">
              मिट्टी से बाजार तक हुनर की पहचान
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="h-4 w-4" />
              {t('nav.home')}
            </NavLink>
            <NavLink to="/explore" className={navLinkClass}>
              <Compass className="h-4 w-4" />
              {t('nav.explore')}
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/orders" className={navLinkClass}>
                <Package className="h-4 w-4" />
                {t('nav.orders')}
              </NavLink>
            )}
            {isSeller && (
              <NavLink to="/seller" className={navLinkClass}>
                <Store className="h-4 w-4" />
                {t('nav.seller')}
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" />
                {t('nav.admin')}
              </NavLink>
            )}
            <NavLink to="/about" className={navLinkClass}>
              <Info className="h-4 w-4" />
              {t('nav.about')}
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Cart Button */}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-surface px-3 py-2 text-sm font-semibold text-ink-900 transition hover:border-brand-500 hover:text-brand-700"
              aria-label={t('nav.cart')}
            >
              <ShoppingBag className="h-4 w-4 text-brand-600" />
              <span className="hidden sm:inline">{t('nav.cart')}</span>
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1.5 text-xs font-bold text-ink-900">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Profile Button */}
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-surface px-3 py-2 text-sm font-medium text-ink-900 transition hover:border-brand-500 hover:text-brand-700"
              aria-label={t('nav.profile')}
            >
              <UserCircle2 className="h-4 w-4 text-brand-600" />
              <span className="hidden max-w-24 truncate sm:inline">
                {user ? user.name.split(' ')[0] : t('nav.profile')}
              </span>
            </Link>

            {/* Login / Logout Desktop */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={openLogoutModal}
                className="hidden items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-ink-600 transition hover:bg-red-50 hover:text-red-600 md:inline-flex"
                title={t('nav.logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 md:inline-flex"
              >
                <LogIn className="h-4 w-4" />
                {t('nav.login')}
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-ink-900 md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-surface px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Home className="h-4 w-4" />
                {t('nav.home')}
              </NavLink>
              <NavLink to="/explore" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Compass className="h-4 w-4" />
                {t('nav.explore')}
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/orders" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  <Package className="h-4 w-4" />
                  {t('nav.orders')}
                </NavLink>
              )}
              {isSeller && (
                <NavLink to="/seller" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  <Store className="h-4 w-4" />
                  {t('nav.seller')}
                </NavLink>
              )}
              {isAdmin && (
                <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4" />
                  {t('nav.admin')}
                </NavLink>
              )}
              <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Info className="h-4 w-4" />
                {t('nav.about')}
              </NavLink>

              <div className="mt-2 border-t border-slate-100 pt-2">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={openLogoutModal}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('nav.logout')}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <LogIn className="h-4 w-4" />
                    {t('nav.login')}
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Logout Confirmation Pop-Up Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-ink-900">Confirm Logout</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-ink-600">
              Are you sure you want to log out of your MITTI MART account?
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-900 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700"
              >
                Confirm Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}