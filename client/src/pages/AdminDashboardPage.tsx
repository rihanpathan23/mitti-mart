import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  Copy,
  Crown,
  FolderPlus,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { api, Category, Order, Shop, User as AuthUser } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface AdminStats {
  totalUsers: number;
  totalShops: number;
  verifiedShopsCount: number;
  pendingShopsCount: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

type AdminMemberUser = AuthUser & {
  isMainAdmin?: boolean;
  adminRequestStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
  adminRequestReason?: string | null;
};

type AdminOrder = Order & {
  customer?: {
    name: string;
    email?: string;
  };
};

const ICON_EMOJI_MAP: Record<string, string> = {
  flame: '🏺',
  shirt: '🧵',
  sparkles: '✨',
  leaf: '🌾',
  utensils: '🌶️',
  trees: '🎋',
  gem: '💍',
  store: '🛍️',
};

function formatCategoryIcon(icon?: string | null): string {
  if (!icon) return '🛍️';
  const key = icon.trim().toLowerCase();
  return ICON_EMOJI_MAP[key] || icon;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminDashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const initialIsMainAdmin = Boolean((user as AdminMemberUser | null)?.isMainAdmin);

  const [canManageAdmins, setCanManageAdmins] = useState<boolean>(initialIsMainAdmin);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Main Admin requests & direct admin management state
  const [pendingRequests, setPendingRequests] = useState<AdminMemberUser[]>([]);
  const [adminsList, setAdminsList] = useState<AdminMemberUser[]>([]);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [grantEmail, setGrantEmail] = useState('');
  const [grantingAdmin, setGrantingAdmin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // New business category form state
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatHi, setNewCatHi] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🛍️');
  const [creatingCat, setCreatingCat] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, shopsRes, catRes, reqResult] = await Promise.all([
        api.get<{ stats: AdminStats; recentOrders: AdminOrder[] }>('/orders/admin/overview'),
        api.get<{ shops: Shop[] }>('/shops?includeUnverified=true'),
        api.get<{ categories: Category[] }>('/shops/categories'),
        api
          .get<{ pendingRequests: AdminMemberUser[]; admins: AdminMemberUser[] }>(
            '/auth/admin-requests'
          )
          .then((res) => ({ ok: true as const, data: res.data }))
          .catch(() => ({ ok: false as const, data: null })),
      ]);

      setStats(overviewRes.data.stats || null);
      setOrders(overviewRes.data.recentOrders || []);
      setShops(shopsRes.data.shops || []);
      setCategories(catRes.data.categories || []);

      if (reqResult.ok && reqResult.data) {
        setCanManageAdmins(true);
        setPendingRequests(reqResult.data.pendingRequests || []);
        setAdminsList(reqResult.data.admins || []);
      } else {
        setCanManageAdmins(false);
        setPendingRequests([]);
        setAdminsList([]);
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load admin overview.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      void loadAdminData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAdmin, loadAdminData]);

  const handleCopyInviteLink = async () => {
    const url = `${window.location.origin}/admin-login`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setNotice({ type: 'success', text: `Share this Admin Portal URL: ${url}` });
    }
  };

  const handleGrantAdminByEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!grantEmail.trim()) return;

    setGrantingAdmin(true);
    setNotice(null);
    try {
      const res = await api.post<{ user: AdminMemberUser }>('/auth/admin-grant', {
        email: grantEmail.trim(),
      });
      setGrantEmail('');
      setNotice({
        type: 'success',
        text: res.message || 'Admin access granted successfully.',
      });
      await loadAdminData();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to grant admin access.',
      });
    } finally {
      setGrantingAdmin(false);
    }
  };

  const handleAdminRequestAction = async (
    targetUserId: string,
    action: 'APPROVE' | 'REJECT' | 'REVOKE'
  ) => {
    setBusyUserId(targetUserId);
    setNotice(null);
    try {
      const res = await api.patch<{ user: AdminMemberUser }>(
        `/auth/admin-requests/${targetUserId}`,
        { action }
      );
      setNotice({
        type: 'success',
        text: res.message || `Action ${action} completed.`,
      });
      await loadAdminData();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process admin request.',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleShop = async (
    shop: Shop,
    patch: { isVerified?: boolean; isActive?: boolean }
  ) => {
    try {
      const res = await api.patch<{ shop: Shop }>(`/shops/${shop.id}/verify`, patch);
      setShops((prev) => prev.map((s) => (s.id === shop.id ? { ...s, ...res.data.shop } : s)));
      setNotice({ type: 'success', text: `Updated ${shop.name}.` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update shop.',
      });
    }
  };

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;

    setCreatingCat(true);
    setNotice(null);
    try {
      const res = await api.post<{ category: Category }>('/shops/categories', {
        nameEn: newCatEn.trim(),
        nameHi: newCatHi.trim() || newCatEn.trim(),
        slug: toSlug(newCatEn) || `category-${Date.now()}`,
        icon: newCatIcon.trim() || '🛍️',
      });
      setCategories((prev) =>
        prev.some((c) => c.id === res.data.category.id) ? prev : [...prev, res.data.category]
      );
      setNewCatEn('');
      setNewCatHi('');
      setNewCatIcon('🛍️');
      setNotice({ type: 'success', text: `Added business tab "${res.data.category.nameEn}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to add category.',
      });
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    try {
      await api.delete(`/shops/categories/${cat.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setNotice({ type: 'success', text: `Removed category "${cat.nameEn}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete category.',
      });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <ShieldCheck className="mx-auto h-12 w-12 text-brand-600" />
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Admin Access Restricted</h1>
          <p className="mt-1 text-sm text-ink-600">
            This dashboard is available only to approved MITTI MART administrators.
          </p>
          <Link
            to="/admin-login"
            className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-100">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-500" />
            {canManageAdmins ? 'Main Admin Control Center' : 'Admin Control Center'}
          </span>
          {canManageAdmins && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-2.5 py-0.5 text-[11px] font-extrabold text-ink-900">
              <Crown className="h-3 w-3" />
              MAIN ADMIN
            </span>
          )}
          {canManageAdmins && pendingRequests.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              {pendingRequests.length} Pending Request{pendingRequests.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">MITTI MART Admin</h1>
        <p className="mt-1 text-xs text-brand-100 sm:text-sm">
          Manage business tabs, verify shops, monitor orders, and control admin access directly from
          this dashboard.
        </p>
      </div>

      {notice && (
        <div
          className={`mt-5 rounded-xl px-4 py-3 text-sm font-semibold ${
            notice.type === 'success' ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-600'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* KPI Cards */}
      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-ink-600">Order Volume</p>
            <p className="mt-1 text-2xl font-extrabold text-brand-700">₹{stats.totalRevenue}</p>
            <p className="mt-0.5 text-xs text-ink-600">{stats.totalOrders} total orders</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-ink-600">Registered Shops</p>
            <p className="mt-1 text-2xl font-extrabold text-ink-900">{stats.totalShops}</p>
            <p className="mt-0.5 text-xs text-ink-600">
              {stats.verifiedShopsCount} verified • {stats.pendingShopsCount} pending
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-ink-600">Listed Products</p>
            <p className="mt-1 text-2xl font-extrabold text-ink-900">{stats.totalProducts}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-ink-600">Total Users</p>
            <p className="mt-1 text-2xl font-extrabold text-ink-900">{stats.totalUsers}</p>
          </div>
        </div>
      )}

      {/* WhatsApp-Style Main Admin Panel (Direct in Website — Zero Database Tool Needed) */}
      {canManageAdmins && (
        <section className="mt-8 rounded-2xl border border-gold-500/40 bg-surface p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
                <UserCheck className="h-5 w-5 text-brand-600" />
                Manage Admins & Access Requests ({pendingRequests.length} pending)
              </h2>
              <p className="text-xs text-ink-600">
                Approve incoming requests from /admin-login, add any registered user as Admin, or
                revoke access anytime.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyInviteLink()}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-extrabold text-brand-700 transition hover:bg-brand-100 sm:self-center"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedLink ? 'Portal Link Copied!' : 'Copy Admin Request Link'}
            </button>
          </div>

          {/* Direct Add Admin by Email */}
          <form
            onSubmit={handleGrantAdminByEmail}
            className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-ink-600">
                Add New Admin Directly (Registered Email)
              </label>
              <input
                type="email"
                required
                value={grantEmail}
                onChange={(e) => setGrantEmail(e.target.value)}
                placeholder="Enter registered user's email (e.g. faculty@college.edu)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={grantingAdmin}
              className="inline-flex items-center justify-center gap-1.5 self-stretch rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-700 disabled:opacity-50 sm:mt-5 sm:self-auto"
            >
              <UserPlus className="h-4 w-4" />
              {grantingAdmin ? 'Adding...' : 'Make Admin'}
            </button>
          </form>

          {/* Pending Requests List */}
          <div className="mt-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-600">
              Pending Admin Requests ({pendingRequests.length})
            </h3>
            <div className="mt-3 space-y-3">
              {pendingRequests.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-ink-600">
                  No pending admin requests right now. Share the Admin Request Link above when
                  someone needs admin access.
                </p>
              ) : (
                pendingRequests.map((reqUser) => {
                  const isBusy = busyUserId === reqUser.id;
                  return (
                    <div
                      key={reqUser.id}
                      className="flex flex-col gap-3 rounded-2xl border border-gold-500/30 bg-gold-50/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-ink-900">{reqUser.name}</p>
                        <p className="text-xs text-ink-600">
                          {reqUser.email}
                          {reqUser.phone ? ` • ${reqUser.phone}` : ''}
                        </p>
                        {reqUser.adminRequestReason && (
                          <p className="mt-1 text-xs font-medium text-brand-700">
                            Reason: {reqUser.adminRequestReason}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAdminRequestAction(reqUser.id, 'APPROVE')}
                          className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAdminRequestAction(reqUser.id, 'REJECT')}
                          className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Admins List */}
          {adminsList.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-600">
                Active Admins ({adminsList.length})
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {adminsList.map((adm) => (
                  <div
                    key={adm.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink-900">{adm.name}</p>
                      <p className="truncate text-[11px] text-ink-600">{adm.email}</p>
                    </div>
                    {adm.isMainAdmin ? (
                      <span className="shrink-0 rounded-lg bg-gold-100 px-2 py-0.5 text-[10px] font-extrabold text-ink-900">
                        Main Admin
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyUserId === adm.id}
                        onClick={() => void handleAdminRequestAction(adm.id, 'REVOKE')}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <UserMinus className="h-3 w-3" />
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Manage Business Tabs */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
          <FolderPlus className="h-5 w-5 text-brand-600" />
          Manage Business Tabs
        </h2>

        <form onSubmit={handleCreateCategory} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={newCatIcon}
            onChange={(e) => setNewCatIcon(e.target.value)}
            placeholder="Icon (e.g. 🏺)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={newCatEn}
            onChange={(e) => setNewCatEn(e.target.value)}
            placeholder="Category Name (English)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            value={newCatHi}
            onChange={(e) => setNewCatHi(e.target.value)}
            placeholder="Category Name (Hindi, optional)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={creatingCat}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {creatingCat ? 'Adding...' : '+ Add Tab'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-ink-900"
            >
              <span>
                {formatCategoryIcon(cat.icon)} {cat.nameEn}
              </span>
              <button
                type="button"
                onClick={() => void handleDeleteCategory(cat)}
                aria-label={`Delete ${cat.nameEn}`}
                className="text-slate-400 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Shops Moderation */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-ink-900">Shops ({shops.length})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {shops.map((shop) => (
            <div
              key={shop.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/shop/${shop.slug}`}
                    className="text-sm font-bold text-ink-900 hover:text-brand-700"
                  >
                    {shop.name}
                  </Link>
                  {shop.isVerified && <BadgeCheck className="h-4 w-4 text-brand-600" />}
                  {!shop.isActive && (
                    <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                      PAUSED
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-600">
                  {shop.city} • {shop.phone}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleShop(shop, { isVerified: !shop.isVerified })}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    shop.isVerified
                      ? 'border border-slate-200 text-ink-600 hover:bg-slate-50'
                      : 'bg-brand-600 text-white hover:bg-brand-700'
                  }`}
                >
                  {shop.isVerified ? 'Unverify' : 'Verify Shop'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleShop(shop, { isActive: !shop.isActive })}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-900 hover:bg-slate-50"
                >
                  {shop.isActive ? (
                    <>
                      <PauseCircle className="h-3.5 w-3.5 text-red-500" />
                      Pause
                    </>
                  ) : (
                    <>
                      <PlayCircle className="h-3.5 w-3.5 text-brand-600" />
                      Activate
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-ink-900">Recent Orders ({orders.length})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {orders.length === 0 ? (
            <p className="py-4 text-xs text-ink-600">No orders placed yet.</p>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
              >
                <div>
                  <span className="font-extrabold text-brand-700">{ord.orderNumber}</span>
                  <span className="ml-2 text-ink-600">
                    {ord.customer?.name || ord.customerPhone} • {ord.fulfillmentType} •{' '}
                    {ord.paymentMethod}
                  </span>
                </div>
                <span className="text-sm font-extrabold text-ink-900">₹{ord.totalAmount}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}