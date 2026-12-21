import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  Store,
  User,
  UserPlus,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { SUPPORTED_LANGUAGES, SupportedLangCode } from '../i18n';

function normalizeIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  if (digits.length === 10) {
    return digits;
  }
  return null;
}

export default function RegisterPage() {
  const { i18n } = useTranslation();
  const { user, isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'CUSTOMER' | 'SUPPLIER'>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState('');

  const handleUpgradeToSeller = async () => {
    setError('');
    setUpgrading(true);
    try {
      const res = await api.post<{ token?: string }>('/auth/become-seller', {});
      if (res.data?.token) {
        if (localStorage.getItem('mitti_mart_token') !== null) {
          localStorage.setItem('mitti_mart_token', res.data.token);
        }
        if (localStorage.getItem('token') !== null) {
          localStorage.setItem('token', res.data.token);
        }
      }
      window.location.assign('/seller');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to upgrade your account to Seller.'
      );
      setUpgrading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = normalizeIndianMobile(phone);
    if (!cleanPhone) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);

    try {
      const langCode = i18n.language?.split('-')[0] as SupportedLangCode;
      const preferredLang: SupportedLangCode = SUPPORTED_LANGUAGES.some(
        (item) => item.code === langCode
      )
        ? langCode
        : 'en';

      const createdUser = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhone,
        password,
        role,
        preferredLang,
      });

      if (createdUser.role === 'SUPPLIER') {
        navigate('/seller', { replace: true });
      } else {
        navigate('/explore', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Logged-in User View: No duplicate registration form — direct Seller Upgrade!
  if (isAuthenticated && user) {
    const alreadySeller = user.role === 'SUPPLIER' || user.role === 'ADMIN';

    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-surface p-6 text-center shadow-lg shadow-slate-200/60 sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
            <Store className="h-7 w-7" />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900">
            {alreadySeller ? 'Your Seller Account is Ready!' : 'Become a MITTI MART Seller'}
          </h1>
          <p className="mt-1.5 text-sm text-ink-600">
            {alreadySeller
              ? 'You already have Seller access on this account. Open Seller Hub to manage your shop and products.'
              : 'You are already signed in as a Customer. Upgrade this same account to open your local shop — no new account needed.'}
          </p>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-ink-700">
            <div className="flex items-center justify-between py-1">
              <span className="text-ink-500">Account Name</span>
              <span className="font-bold text-ink-900">{user.name}</span>
            </div>
            {user.phone && (
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-500">Mobile Number</span>
                <span className="font-bold text-ink-900">{user.phone}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-1">
              <span className="text-ink-500">Email</span>
              <span className="font-bold text-ink-900">{user.email}</span>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          {alreadySeller ? (
            <Link
              to="/seller"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-700"
            >
              Open Seller Hub
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled={upgrading}
              onClick={() => void handleUpgradeToSeller()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 py-3 text-sm font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {upgrading ? 'Upgrading Account...' : 'Upgrade to Seller & Open Shop'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-surface p-6 shadow-lg shadow-slate-200/60 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <MittiMartLogo size="md" showText showTagline />
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink-900">
            Join MITTI MART
          </h1>
          <p className="mt-1 text-sm text-ink-600">
            Create your free account (one account per mobile number &amp; email).
          </p>
        </div>

        {/* Role Selector Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
              role === 'CUSTOMER'
                ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                : 'border-slate-200 bg-surface hover:border-brand-500/50 hover:bg-slate-50'
            }`}
          >
            <span
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                role === 'CUSTOMER'
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-ink-600'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="mt-2.5 text-sm font-bold text-ink-900">Customer</span>
            <span className="text-xs text-ink-600">Buy from nearby shops</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('SUPPLIER')}
            className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
              role === 'SUPPLIER'
                ? 'border-gold-500 bg-gold-50/80 ring-2 ring-gold-500/20'
                : 'border-slate-200 bg-surface hover:border-gold-500/50 hover:bg-slate-50'
            }`}
          >
            <span
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                role === 'SUPPLIER'
                  ? 'bg-gold-500 text-ink-900'
                  : 'bg-slate-100 text-ink-600'
              }`}
            >
              <Store className="h-4 w-4" />
            </span>
            <span className="mt-2.5 text-sm font-bold text-ink-900">Artisan / Seller</span>
            <span className="text-xs text-ink-600">Open your local shop</span>
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumbhar"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Mobile Number (Used for Login)
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              Password (min 6 characters)
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-ink-900"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold shadow-sm transition disabled:opacity-60 ${
              role === 'SUPPLIER'
                ? 'bg-gold-500 text-ink-900 hover:bg-gold-600 hover:text-white'
                : 'bg-brand-600 text-white hover:bg-brand-700'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            {submitting
              ? 'Creating Account...'
              : role === 'SUPPLIER'
                ? 'Create Seller Account'
                : 'Create Customer Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">
            Sign in with Mobile Number
          </Link>
        </p>
      </div>
    </div>
  );
}