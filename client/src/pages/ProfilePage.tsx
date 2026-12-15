import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe2,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  Package,
  Save,
  Store,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { changeAppLanguage, SUPPORTED_LANGUAGES, SupportedLangCode } from '../i18n';

const FLIPKART_SELLER_STEPS = [
  'Zero middlemen commission — keep 100% of your local product earnings',
  'Set up your local shop name, phone/WhatsApp, pickup & delivery options',
  'List handcrafted, organic, or neighborhood products in minutes',
  'Receive direct orders and grow local business across India',
];

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = (i18n.language?.split('-')[0] || 'en') as SupportedLangCode;
  const activeLangObj =
    SUPPORTED_LANGUAGES.find((item) => item.code === currentLang) || SUPPORTED_LANGUAGES[0];

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [langSavedToast, setLangSavedToast] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setLatitude(user.latitude ?? null);
      setLongitude(user.longitude ?? null);
    }
  }, [user]);

  const handleLanguageSelect = async (langCode: SupportedLangCode) => {
    changeAppLanguage(langCode);
    setLangDropdownOpen(false);
    setLangSavedToast(true);
    window.setTimeout(() => setLangSavedToast(false), 2000);

    if (isAuthenticated) {
      try {
        await updateProfile({ preferredLang: langCode });
      } catch {
        // Local language state already updated
      }
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }

    setLocating(true);
    setStatusMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(Number(position.coords.latitude.toFixed(6)));
        setLongitude(Number(position.coords.longitude.toFixed(6)));
        setLocating(false);
        setStatusMessage({
          type: 'success',
          text: 'GPS coordinates captured. Click Save Changes to update your profile.',
        });
      },
      () => {
        setLocating(false);
        setStatusMessage({
          type: 'error',
          text: 'Unable to fetch GPS location. Please allow location access.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    setSaving(true);
    setStatusMessage(null);

    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        latitude,
        longitude,
      });
      setStatusMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate('/');
  };

  const isSeller = user?.role === 'SUPPLIER' || user?.role === 'ADMIN';

  return (
    <div className="mx-auto max-w-5xl overflow-x-hidden px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Card with Compact Change Language Dropdown */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-ink-900 p-5 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-lg font-extrabold text-gold-100 ring-1 ring-white/25 sm:h-14 sm:w-14 sm:text-xl">
              {user ? user.name.charAt(0).toUpperCase() : <UserCircle2 className="h-7 w-7 sm:h-8 sm:w-8" />}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-2xl">
                {user ? user.name : t('profile.title')}
              </h1>
              <p className="truncate text-xs text-brand-100 sm:text-sm">
                {user ? user.email : 'Manage your account, language, and local seller tools'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Compact Change Language Button + Dropdown List */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-ink-900 shadow-sm transition hover:bg-brand-50"
              >
                <Globe2 className="h-4 w-4 text-brand-600" />
                <span>Change Language</span>
                <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-extrabold text-brand-700">
                  {activeLangObj.nativeName}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    langDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {langDropdownOpen && (
                <div className="absolute left-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-surface py-1.5 text-ink-900 shadow-xl sm:left-auto sm:right-0">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const selected = currentLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => void handleLanguageSelect(lang.code)}
                        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition ${
                          selected
                            ? 'bg-brand-50 font-extrabold text-brand-700'
                            : 'font-medium text-ink-900 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <span className="text-sm font-bold">{lang.nativeName}</span>
                          <span className="ml-2 text-[11px] text-ink-600">{lang.englishName}</span>
                        </div>
                        {selected && <Check className="h-4 w-4 text-brand-600" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-red-500/80"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t('nav.logout')}
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-ink-900 hover:bg-gold-600 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                {t('nav.login')}
              </Link>
            )}
          </div>
        </div>

        {langSavedToast && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-100">
            <CheckCircle2 className="h-3.5 w-3.5 text-gold-500" />
            Language updated to {activeLangObj.nativeName} ({activeLangObj.englishName})
          </div>
        )}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        {/* Left & Center: Flipkart-Style Become a Seller + Profile Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Flipkart-Style Become a Seller Card */}
          <section className="rounded-2xl border border-gold-500/30 bg-gradient-to-r from-gold-50/80 via-surface to-brand-50/50 p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-ink-900">
                  <Store className="h-3.5 w-3.5" />
                  Become a Seller
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-ink-900 sm:text-xl">
                  Sell Your Local Business Products on MITTI MART
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
                  Built for local businesses, artisans, and neighborhood shops across India that
                  want digital visibility and direct customers without middlemen.
                </p>
              </div>

              <Link
                to={isSeller ? '/seller' : '/register'}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white"
              >
                <Store className="h-4 w-4" />
                {isSeller ? 'Open Seller Hub' : 'Become a Seller'}
              </Link>
            </div>

            <div className="mt-4 grid gap-2 border-t border-slate-200/80 pt-4 sm:grid-cols-2">
              {FLIPKART_SELLER_STEPS.map((step) => (
                <div key={step} className="flex items-start gap-2 text-xs text-ink-900">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Account Details Form */}
          {isAuthenticated ? (
            <section className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-ink-900">{t('profile.accountDetails')}</h2>

              {statusMessage && (
                <div
                  className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                    statusMessage.type === 'success'
                      ? 'bg-brand-50 text-brand-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                    Delivery / Local Address
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, Area, City, Pincode"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <div>
                        <p className="text-sm font-semibold text-ink-900">Saved GPS Location</p>
                        <p className="text-xs text-ink-600">
                          {latitude !== null && longitude !== null
                            ? `Lat: ${latitude}, Lng: ${longitude}`
                            : 'Not set yet — capture GPS to find nearby shops.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={locating}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-600 bg-surface px-3.5 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-60"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {locating ? 'Detecting...' : 'Use Current GPS'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : t('common.saveChanges')}
                </button>
              </form>
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-surface p-6 text-center">
              <p className="text-sm text-ink-600">
                Sign in to save your address, track orders, or manage your seller shop.
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <LogIn className="h-4 w-4" />
                {t('nav.login')}
              </Link>
            </section>
          )}
        </div>

        {/* Right Column: Quick Links */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-600">
              Quick Actions
            </h3>
            <div className="mt-3 flex flex-col gap-2.5">
              <Link
                to="/orders"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-ink-900 transition hover:border-brand-500 hover:bg-brand-50/40"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Package className="h-4 w-4 text-brand-600" />
                  {t('profile.myOrders')}
                </span>
                <span className="text-xs text-ink-600">→</span>
              </Link>

              <Link
                to={isSeller ? '/seller' : '/register'}
                className="flex items-center justify-between rounded-xl border border-gold-500/40 bg-gold-50/60 px-4 py-3 text-sm font-semibold text-ink-900 transition hover:bg-gold-100/70"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Store className="h-4 w-4 text-gold-600" />
                  {isSeller ? t('profile.sellerDashboard') : 'Become a Seller'}
                </span>
                <span className="text-xs text-gold-600">→</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>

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
    </div>
  );
}