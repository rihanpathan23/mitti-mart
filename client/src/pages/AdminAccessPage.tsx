import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Lock, Mail, Phone, ShieldCheck, User, UserPlus } from 'lucide-react';
import { api, User as AuthUser } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type PortalTab = 'login' | 'request';

type AdminRequestUser = AuthUser & {
  adminRequestStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
};

export default function AdminAccessPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<PortalTab>('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [reqPassword, setReqPassword] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setFeedback(null);

    try {
      const checkRes = await api.post<{ token: string; user: AdminRequestUser }>('/auth/login', {
        email: loginEmail.trim(),
        password: loginPassword,
      });

      const loggedUser = checkRes.data.user;
      if (loggedUser.role !== 'ADMIN') {
        setFeedback({
          type: 'error',
          text:
            loggedUser.adminRequestStatus === 'PENDING'
              ? 'Your admin access request is still pending Main Admin approval.'
              : 'This account does not have approved Admin access. Submit an Admin Request first.',
        });
        return;
      }

      if (checkRes.data.token) {
        localStorage.setItem('mitti_mart_token', checkRes.data.token);
      }
      await login(loginEmail.trim(), loginPassword);
      navigate('/admin', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Admin sign-in failed.',
      });
    } finally {
      setLoggingIn(false);
    }
  };

  const handleRequestAccess = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingRequest(true);
    setFeedback(null);

    try {
      const res = await api.post<{ user: AdminRequestUser }>('/auth/admin-request', {
        name: reqName.trim(),
        email: reqEmail.trim(),
        phone: reqPhone.trim() || undefined,
        reason: reqReason.trim() || undefined,
        password: reqPassword,
      });

      setFeedback({
        type: 'success',
        text:
          res.message ||
          'Admin access request sent! Main Admin will review and approve it.',
      });
      setReqName('');
      setReqEmail('');
      setReqPhone('');
      setReqReason('');
      setReqPassword('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to submit admin request.',
      });
    } finally {
      setSubmittingRequest(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-3xl border border-slate-200 bg-surface p-7 shadow-lg sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-ink-900">Admin Portal</h1>
          <p className="mt-1 text-xs text-ink-600">
            Authorized sign-in or request access for Main Admin approval
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setFeedback(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              activeTab === 'login'
                ? 'bg-white text-brand-700 shadow-2xs'
                : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Admin Login
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('request');
              setFeedback(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              activeTab === 'request'
                ? 'bg-white text-brand-700 shadow-2xs'
                : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Request Access
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl px-4 py-3 text-xs font-semibold ${
              feedback.type === 'success'
                ? 'bg-brand-50 text-brand-700'
                : 'border border-red-200 bg-red-50 text-red-600'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {activeTab === 'login' ? (
          <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In as Admin'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestAccess} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="member@example.com"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Phone (Optional)
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Role / Reason for Access
              </label>
              <input
                type="text"
                value={reqReason}
                onChange={(e) => setReqReason(e.target.value)}
                placeholder="e.g. Coordinator / Verification team"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Create Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={reqPassword}
                  onChange={(e) => setReqPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingRequest}
              className="w-full rounded-xl bg-gold-500 py-3 text-sm font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60"
            >
              {submittingRequest ? 'Sending Request...' : 'Request Admin Access'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}