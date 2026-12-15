import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { api, Category, Product, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { addToCart, getItemQuantity } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const isDevanagari = i18n.language?.startsWith('hi') || i18n.language?.startsWith('mr');

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      setLoading(true);
      try {
        const coordsQuery =
          user?.latitude != null && user?.longitude != null
            ? `?lat=${user.latitude}&lng=${user.longitude}`
            : '';
        const productCoords = coordsQuery ? `${coordsQuery}&sort=nearby` : '?sort=nearby';

        const [catRes, shopRes, prodRes] = await Promise.all([
          api.get<{ categories: Category[] }>('/shops/categories'),
          api.get<{ shops: Shop[] }>(`/shops${coordsQuery}`),
          api.get<{ products: Product[] }>(`/products${productCoords}`),
        ]);

        if (!active) return;
        setCategories(catRes.data.categories || []);
        setShops((shopRes.data.shops || []).slice(0, 6));
        setProducts((prodRes.data.products || []).slice(0, 8));
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadHomeData();
    return () => {
      active = false;
    };
  }, [user?.latitude, user?.longitude]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div className="pb-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-brand-700 to-brand-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {t('hero.badge')}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {t('hero.title')}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
              {t('hero.subtitle')}
            </p>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('common.searchPlaceholder')}
                  className="w-full rounded-2xl border border-white/20 bg-white py-3.5 pl-11 pr-4 text-sm text-ink-900 shadow-lg placeholder:text-slate-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/30"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-ink-900 shadow-lg transition hover:bg-gold-600 hover:text-white"
              >
                <Search className="h-4 w-4" />
                {t('nav.explore')}
              </button>
            </form>

            {/* Quick CTA Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <MapPin className="h-4 w-4 text-gold-100" />
                {t('hero.exploreBtn')}
              </Link>
              <Link
                to={user?.role === 'SUPPLIER' ? '/seller' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl border border-gold-500/50 bg-gold-500/15 px-4 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-gold-500 hover:text-ink-900"
              >
                <Store className="h-4 w-4" />
                {t('hero.sellBtn')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Categories Section */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
              {t('common.categories')}
            </h2>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-xl transition group-hover:bg-brand-600 group-hover:text-white">
                    {cat.icon || '🏺'}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink-900 group-hover:text-brand-700">
                      {isDevanagari ? cat.nameHi : cat.nameEn}
                    </p>
                    <p className="text-xs text-ink-600">
                      {cat._count?.products ?? 0} items
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Nearby Shops Section */}
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                {t('common.nearbyShops')}
              </h2>
              <p className="text-xs text-ink-600">
                Direct local artisans & neighborhood stores around you
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              {t('nav.explore')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : shops.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center text-sm text-ink-600">
              No active shops found yet. Be the first local artisan to open a shop!
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shops.map((shop) => (
                <Link
                  key={shop.id}
                  to={`/shop/${shop.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-brand-700">
                          {shop.imageUrl ? (
                            <img
                              src={shop.imageUrl}
                              alt={shop.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Store className="h-6 w-6" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="flex items-center gap-1 truncate text-base font-bold text-ink-900 group-hover:text-brand-700">
                            {shop.name}
                            {shop.isVerified && (
                              <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" />
                            )}
                          </h3>
                          <p className="flex items-center gap-1 text-xs text-ink-600">
                            <MapPin className="h-3.5 w-3.5 text-gold-600" />
                            {shop.city}
                            {shop.distanceKm != null && (
                              <span className="font-semibold text-brand-700">
                                • {shop.distanceKm} {t('common.kmAway')}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {shop.description && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-600">
                        {shop.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {shop.supportsDelivery && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                          <Truck className="h-3 w-3" />
                          {t('common.delivery')}
                        </span>
                      )}
                      {shop.supportsPickup && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-gold-50 px-2 py-0.5 text-[11px] font-semibold text-gold-600">
                          <Package className="h-3 w-3" />
                          {t('common.pickup')}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-brand-600 group-hover:translate-x-0.5">
                      {t('common.viewShop')} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Featured Products Section */}
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                {t('common.featuredProducts')}
              </h2>
              <p className="text-xs text-ink-600">
                Handcrafted goods & fresh local produce ready for pickup or delivery
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              See More <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center text-sm text-ink-600">
              No products listed yet.
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const qtyInCart = getItemQuantity(product.id);
                const outOfStock = product.stock <= 0;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:border-brand-500 hover:shadow-md"
                  >
                    <Link
                      to={`/shop/${product.shop?.slug || product.shopId}`}
                      className="relative block h-44 bg-slate-100"
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-gold-50 text-4xl">
                          {product.category?.icon || '🏺'}
                        </div>
                      )}

                      {product.distanceKm != null && (
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                          <MapPin className="h-3 w-3 text-gold-500" />
                          {product.distanceKm} km
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                            {isDevanagari
                              ? product.category?.nameHi || product.category?.nameEn
                              : product.category?.nameEn}
                          </span>
                          {product.avgRating ? (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-gold-600">
                              <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                              {product.avgRating}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-ink-900">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-ink-600">
                          {product.shop?.name} • {product.unit}
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-ink-900">
                            ₹{product.price}
                          </span>
                          {product.mrp && product.mrp > product.price && (
                            <span className="text-xs text-slate-400 line-through">
                              ₹{product.mrp}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => addToCart(product, 1)}
                          className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                            outOfStock
                              ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                              : qtyInCart > 0
                                ? 'bg-gold-500 text-ink-900 hover:bg-gold-600 hover:text-white'
                                : 'bg-brand-600 text-white hover:bg-brand-700'
                          }`}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {outOfStock
                            ? 'Out of Stock'
                            : qtyInCart > 0
                              ? `In Cart (${qtyInCart}) + Add`
                              : t('common.addToCart')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}