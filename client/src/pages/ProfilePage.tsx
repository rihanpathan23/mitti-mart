import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Globe2,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  Package,
  Save,
  ShieldCheck,
  Store,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { changeAppLanguage, SUPPORTED_LANGUAGES, SupportedLangCode } from '../i18n';

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = (i18n.language?.split('-')[0] || 'en') as SupportedLangCode;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [langFeedback, setLangFeedback] = useState('');
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
    setLangFeedback(t('profile.languageSaved'));
    window.setTimeout(() => setLangFeedback(''), 2500);

    if (isAuthenticated) {
      try {
        await updateProfile({ preferredLang: langCode });
      } catch {
        // Local language preference is already saved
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
          text: 'Unable to fetch GPS location. Please allow location access in your browser.',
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

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isSeller = user?.role === 'SUPPLIER' || user?.role === 'ADMIN';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-ink-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold text-gold-100 ring-1 ring-white/25">
              {user ? user.name.charAt(0).toUpperCase() : <UserCircle2 className="h-9 w-9" />}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                {user ? user.name : t('profile.title')}
              </h1>
              <p className="mt-0.5 text-sm text-brand-100">
                {user ? user.email : t('profile.subtitle')}
              </p>
              {user && (
                <span className="mt-2 inline-flex items-center rounded-full bg-gold-500/20 px-2.5 py-0.5 text-xs font-semibold text-gold-100 ring-1 ring-gold-500/40">
                  {user.role}
                </span>
              )}
            </div>
          </div>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-red-500/80"
            >
              <LogOut className="h-4 w-4" />
              {t('nav.logout')}
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Left & Center: Language Picker + Account Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Flipkart / Meesho Style Language Selector */}
          <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Globe2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-ink-900">{t('profile.languageTitle')}</h2>
                  <p className="text-xs text-ink-600">{t('profile.languageSubtitle')}</p>
                </div>
              </div>
              {langFeedback && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {langFeedback}
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = currentLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => void handleLanguageSelect(lang.code)}
                    className={`group relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-surface hover:border-brand-500/60 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold ${
                          isSelected
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 text-ink-900 group-hover:bg-brand-100 group-hover:text-brand-700'
                        }`}
                      >
                        {lang.scriptChar}
                      </span>
                      {isSelected && <CheckCircle2 className="h-5 w-5 text-brand-600" />}
                    </div>
                    <span className="mt-3 text-base font-bold text-ink-900">{lang.nativeName}</span>
                    <span className="text-xs text-ink-600">{lang.englishName}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Account Details Form (Authenticated Users) */}
          {isAuthenticated ? (
            <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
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
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                      placeholder="e.g. 9822112233"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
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
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                {/* GPS Location Row */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <div>
                        <p className="text-sm font-semibold text-ink-900">Saved GPS Location</p>
                        <p className="text-xs text-ink-600">
                          {latitude !== null && longitude !== null
                            ? `Lat: ${latitude}, Lng: ${longitude}`
                            : 'Not set yet — capture GPS to sort nearby shops accurately.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={locating}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-600 bg-surface px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-60"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {locating ? 'Detecting...' : 'Use Current GPS'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : t('common.saveChanges')}
                </button>
              </form>
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-surface p-6 text-center">
              <p className="text-sm text-ink-600">
                Log in to save your delivery address, track orders, and manage your local shop.
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                <LogIn className="h-4 w-4" />
                {t('nav.login')} to MITTI MART
              </Link>
            </section>
          )}
        </div>

        {/* Right Column: Quick Shortcuts */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-ink-600">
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

              {isSeller && (
                <Link
                  to="/seller"
                  className="flex items-center justify-between rounded-xl border border-gold-500/40 bg-gold-50/60 px-4 py-3 text-sm font-semibold text-ink-900 transition hover:bg-gold-100/70"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Store className="h-4 w-4 text-gold-600" />
                    {t('profile.sellerDashboard')}
                  </span>
                  <span className="text-xs text-gold-600">→</span>
                </Link>
              )}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center justify-between rounded-xl border border-brand-600/30 bg-brand-50/60 px-4 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-100/70"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-brand-700" />
                    {t('profile.adminDashboard')}
                  </span>
                  <span className="text-xs">→</span>
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}