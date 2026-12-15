import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { api, Order, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    totalShops: number;
    pendingShopsCount: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
  };
  shops: Shop[];
  recentOrders: Array<
    Order & {
      customer?: { id: string; name: string; email: string };
      _count?: { items: number };
    }
  >;
}

export default function AdminDashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingShopId, setUpdatingShopId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<AdminOverviewData>('/orders/admin/overview');
      setData(res.data);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      void loadOverview();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAdmin, loadOverview]);

  const handleToggleShop = async (
    shop: Shop,
    patch: { isVerified?: boolean; isActive?: boolean }
  ) => {
    setUpdatingShopId(shop.id);
    setNotice('');
    try {
      await api.patch(`/shops/${shop.id}/verify`, patch);
      await loadOverview();
      setNotice(`Updated "${shop.name}" status.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to update shop.');
    } finally {
      setUpdatingShopId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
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
            This control panel is reserved for MITTI MART administrators.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-100">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-500" />
          Platform Administration
        </span>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">MITTI MART Admin Overview</h1>
        <p className="mt-1 text-xs text-brand-100 sm:text-sm">
          Verify local shops, monitor orders, and track marketplace growth
        </p>
      </div>

      {notice && (
        <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
          {notice}
        </div>
      )}

      {/* KPI Cards */}
      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
              <span>Total Revenue</span>
              <span className="rounded-lg bg-gold-50 p-1.5 font-extrabold text-gold-600">₹</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-ink-900">₹{stats.totalRevenue}</p>
            <p className="mt-1 text-[11px] text-ink-600">{stats.totalOrders} total orders</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
              <span>Active Shops</span>
              <Store className="h-4 w-4 text-brand-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-ink-900">{stats.totalShops}</p>
            <p className="mt-1 text-[11px] font-semibold text-gold-600">
              {stats.pendingShopsCount} pending verification
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
              <span>Listed Products</span>
              <Package className="h-4 w-4 text-brand-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-ink-900">{stats.totalProducts}</p>
            <p className="mt-1 text-[11px] text-ink-600">Across categories</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-600">
              <span>Registered Users</span>
              <Users className="h-4 w-4 text-brand-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-ink-900">{stats.totalUsers}</p>
            <p className="mt-1 text-[11px] text-ink-600">Customers & artisans</p>
          </div>
        </div>
      )}

      {/* Shops Verification Table / Cards */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-ink-900">Shops Moderation ({data?.shops.length ?? 0})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {(data?.shops || []).map((shop) => {
            const busy = updatingShopId === shop.id;
            return (
              <div
                key={shop.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/shop/${shop.slug}`}
                      className="text-sm font-extrabold text-ink-900 hover:text-brand-600"
                    >
                      {shop.name}
                    </Link>
                    {shop.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-gold-50 px-2.5 py-0.5 text-[11px] font-bold text-gold-600">
                        Pending
                      </span>
                    )}
                    {!shop.isActive && (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600">
                        Paused
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-600">
                    {shop.city} • Owner: {shop.owner?.name || 'Seller'} •{' '}
                    {shop._count?.products ?? 0} products
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleToggleShop(shop, { isVerified: !shop.isVerified })
                    }
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      shop.isVerified
                        ? 'border border-slate-200 text-ink-600 hover:bg-slate-50'
                        : 'bg-brand-600 text-white hover:bg-brand-700'
                    }`}
                  >
                    {shop.isVerified ? 'Unverify' : 'Verify Shop'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleShop(shop, { isActive: !shop.isActive })}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      shop.isActive
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-gold-500 text-ink-900 hover:bg-gold-600 hover:text-white'
                    }`}
                  >
                    {shop.isActive ? 'Pause' : 'Activate'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
          <ShoppingBag className="h-5 w-5 text-brand-600" />
          Recent Orders ({data?.recentOrders.length ?? 0})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {(data?.recentOrders || []).map((ord) => (
            <div
              key={ord.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
            >
              <div>
                <span className="font-extrabold text-brand-700">{ord.orderNumber}</span>{' '}
                <span className="text-ink-600">
                  by {ord.customer?.name || 'Customer'} • {ord.fulfillmentType} • {ord.paymentMethod}
                </span>
              </div>
              <span className="text-sm font-extrabold text-ink-900">₹{ord.totalAmount}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}