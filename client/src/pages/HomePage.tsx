import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Package,
  Phone,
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

interface SellerDisplay {
  id: string;
  name: string;
  slug: string;
  city: string;
  phone: string;
  isVerified: boolean;
  supportsDelivery: boolean;
  supportsPickup: boolean;
  distanceKm?: number | null;
  imageUrl?: string | null;
  description?: string | null;
  itemCount: number;
}

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { addToCart, getItemQuantity } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sellers, setSellers] = useState<SellerDisplay[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const isDevanagari = i18n.language?.startsWith('hi') || i18n.language?.startsWith('mr');

  // Load 8 business categories once
  useEffect(() => {
    let active = true;
    api
      .get<{ categories: Category[] }>('/shops/categories')
      .then((res) => {
        if (active) setCategories(res.data.categories || []);
      })
      .catch((err) => console.error('Categories error:', err));
    return () => {
      active = false;
    };
  }, []);

  // Load sellers & products whenever business tab changes
  useEffect(() => {
    let active = true;

    const loadTabData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort: 'nearby' });
        const shopParams = new URLSearchParams();
        if (user?.latitude != null && user?.longitude != null) {
          params.set('lat', String(user.latitude));
          params.set('lng', String(user.longitude));
          shopParams.set('lat', String(user.latitude));
          shopParams.set('lng', String(user.longitude));
        }

        if (activeCategory === 'all') {
          const [shopRes, prodRes] = await Promise.all([
            api.get<{ shops: Shop[] }>(`/shops?${shopParams.toString()}`),
            api.get<{ products: Product[] }>(`/products?${params.toString()}`),
          ]);
          if (!active) return;

          setSellers(
            (shopRes.data.shops || []).map((s) => ({
              id: s.id,
              name: s.name,
              slug: s.slug,
              city: s.city,
              phone: s.phone,
              isVerified: s.isVerified,
              supportsDelivery: s.supportsDelivery,
              supportsPickup: s.supportsPickup,
              distanceKm: s.distanceKm,
              imageUrl: s.imageUrl,
              description: s.description,
              itemCount: s._count?.products ?? 0,
            }))
          );
          setProducts((prodRes.data.products || []).slice(0, 8));
        } else {
          params.set('category', activeCategory);
          const prodRes = await api.get<{ products: Product[] }>(`/products?${params.toString()}`);
          if (!active) return;

          const catProducts = prodRes.data.products || [];
          setProducts(catProducts.slice(0, 8));

          // Extract unique sellers who listed products in this business category
          const sellerMap = new Map<string, SellerDisplay>();
          for (const prod of catProducts) {
            if (!prod.shop) continue;
            const existing = sellerMap.get(prod.shop.id);
            if (existing) {
              existing.itemCount += 1;
            } else {
              sellerMap.set(prod.shop.id, {
                id: prod.shop.id,
                name: prod.shop.name,
                slug: prod.shop.slug,
                city: prod.shop.city,
                phone: prod.shop.phone,
                isVerified: prod.shop.isVerified,
                supportsDelivery: prod.shop.supportsDelivery,
                supportsPickup: prod.shop.supportsPickup,
                distanceKm: prod.distanceKm,
                itemCount: 1,
              });
            }
          }
          setSellers(Array.from(sellerMap.values()));
        }
      } catch (err) {
        console.error('Home tab load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadTabData();
    return () => {
      active = false;
    };
  }, [activeCategory, user?.latitude, user?.longitude]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  const selectedCatObj = categories.find((c) => c.slug === activeCategory);
  const activeBusinessTitle = selectedCatObj
    ? `${isDevanagari ? selectedCatObj.nameHi : selectedCatObj.nameEn} Sellers`
    : t('common.nearbyShops');

  return (
    <div className="pb-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-brand-700 to-brand-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-gold-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {t('hero.badge')}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {t('hero.title')}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-brand-100 sm:text-base">
              {t('hero.subtitle')}
            </p>

            <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('common.searchPlaceholder')}
                  className="w-full rounded-2xl border border-white/20 bg-white py-3.5 pl-11 pr-4 text-sm text-ink-900 shadow-lg placeholder:text-slate-400 focus:border-gold-500 focus:outline-none"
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
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Business Category Tabs (Direct Seller Discovery) */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                Browse by Business Category
              </h2>
              <p className="text-xs text-ink-600">
                Select any business tab to view all local sellers in that category
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Explore All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
                activeCategory === 'all'
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-200 bg-surface text-ink-900 hover:border-brand-500 hover:bg-brand-50/40'
              }`}
            >
              <span>🏪</span>
              <span>All Businesses</span>
            </button>

            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                      : 'border-slate-200 bg-surface text-ink-900 hover:border-brand-500 hover:bg-brand-50/40'
                  }`}
                >
                  <span>{cat.icon || '🏺'}</span>
                  <span>{isDevanagari ? cat.nameHi : cat.nameEn}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Sellers List for Selected Business Tab */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
              {activeBusinessTitle}{' '}
              <span className="text-base font-semibold text-brand-600">({sellers.length})</span>
            </h2>
            {activeCategory !== 'all' && (
              <Link
                to={`/explore?category=${encodeURIComponent(activeCategory)}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Filter More <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
              ))}
            </div>
          ) : sellers.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center">
              <p className="text-sm font-semibold text-ink-900">
                No sellers have listed products in this category yet.
              </p>
              <Link
                to="/register"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-ink-900 hover:bg-gold-600 hover:text-white"
              >
                <Store className="h-3.5 w-3.5" />
                Be the First Seller Here
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sellers.map((shop) => (
                <div
                  key={shop.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-brand-700">
                        {shop.imageUrl ? (
                          <img src={shop.imageUrl} alt={shop.name} className="h-full w-full object-cover" />
                        ) : (
                          <Store className="h-6 w-6" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="flex items-center gap-1 truncate text-base font-bold text-ink-900">
                          {shop.name}
                          {shop.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" />}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-600">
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

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-ink-900">
                        {shop.itemCount} {shop.itemCount === 1 ? 'Product' : 'Products'}
                      </span>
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
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <a
                      href={`tel:${shop.phone}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-700"
                    >
                      <Phone className="h-3.5 w-3.5 text-brand-600" />
                      Call
                    </a>
                    <Link
                      to={`/shop/${shop.slug}`}
                      className="ml-auto inline-flex items-center rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      {t('common.viewShop')} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Products in Selected Business Tab */}
        {products.length > 0 && (
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                {selectedCatObj
                  ? `${isDevanagari ? selectedCatObj.nameHi : selectedCatObj.nameEn} Products`
                  : t('common.featuredProducts')}
              </h2>
              <Link
                to={activeCategory === 'all' ? '/explore' : `/explore?category=${activeCategory}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                See More <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const qtyInCart = getItemQuantity(product.id);
                const outOfStock = product.stock <= 0;
                return (
                  <div
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:border-brand-500 hover:shadow-md"
                  >
                    <Link to={`/shop/${product.shop?.slug || product.shopId}`} className="relative block h-44 bg-slate-100">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-gold-50 text-4xl">
                          {product.category?.icon || '🏺'}
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold uppercase text-brand-600">
                            {isDevanagari ? product.category?.nameHi || product.category?.nameEn : product.category?.nameEn}
                          </span>
                          {product.avgRating ? (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-gold-600">
                              <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                              {product.avgRating}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-ink-900">{product.name}</h3>
                        <p className="mt-0.5 truncate text-xs text-ink-600">
                          {product.shop?.name} • {product.unit}
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-ink-900">₹{product.price}</span>
                          {product.mrp && product.mrp > product.price && (
                            <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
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
                          {outOfStock ? 'Out of Stock' : qtyInCart > 0 ? `In Cart (${qtyInCart}) + Add` : t('common.addToCart')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}