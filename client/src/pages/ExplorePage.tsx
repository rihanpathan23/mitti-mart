import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BadgeCheck,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Package,
  Phone,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { api, Category, Product, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

type ExploreTab = 'products' | 'shops';
type SortOption = 'nearby' | 'price_asc' | 'price_desc' | 'newest';

export default function ExplorePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { addToCart, getItemQuantity } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<ExploreTab>('products');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearch, setAppliedSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState<SortOption>('nearby');

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    user?.latitude != null && user?.longitude != null
      ? { lat: user.latitude, lng: user.longitude }
      : null
  );
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  const isDevanagari = i18n.language?.startsWith('hi') || i18n.language?.startsWith('mr');

  useEffect(() => {
    if (!coords && user?.latitude != null && user?.longitude != null) {
      setCoords({ lat: user.latitude, lng: user.longitude });
    }
  }, [coords, user?.latitude, user?.longitude]);

  useEffect(() => {
    let active = true;
    api
      .get<{ categories: Category[] }>('/shops/categories')
      .then((res) => {
        if (active) setCategories(res.data.categories || []);
      })
      .catch((err) => console.error('Load categories error:', err));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const fetchResults = async () => {
      setLoading(true);
      try {
        const pParams = new URLSearchParams({ sort: sortBy });
        const sParams = new URLSearchParams();
        if (appliedSearch) {
          pParams.set('search', appliedSearch);
          sParams.set('search', appliedSearch);
        }
        if (selectedCategory) pParams.set('category', selectedCategory);
        if (coords) {
          pParams.set('lat', String(coords.lat));
          pParams.set('lng', String(coords.lng));
          sParams.set('lat', String(coords.lat));
          sParams.set('lng', String(coords.lng));
        }

        const [prodRes, shopRes] = await Promise.all([
          api.get<{ products: Product[] }>(`/products?${pParams.toString()}`),
          api.get<{ shops: Shop[] }>(`/shops?${sParams.toString()}`),
        ]);

        if (!active) return;
        setProducts(prodRes.data.products || []);
        setShops(shopRes.data.shops || []);
      } catch (err) {
        console.error('Explore fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchResults();
    return () => {
      active = false;
    };
  }, [appliedSearch, selectedCategory, sortBy, coords]);

  const syncUrl = (nextSearch: string, nextCategory: string) => {
    const next = new URLSearchParams();
    if (nextSearch) next.set('search', nextSearch);
    if (nextCategory) next.set('category', nextCategory);
    setSearchParams(next, { replace: true });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    setAppliedSearch(cleaned);
    syncUrl(cleaned, selectedCategory);
  };

  const handleCategorySelect = (slug: string) => {
    const nextCat = selectedCategory === slug ? '' : slug;
    setSelectedCategory(nextCat);
    setActiveTab('products');
    syncUrl(appliedSearch, nextCat);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setSelectedCategory('');
    setSortBy('nearby');
    setSearchParams({}, { replace: true });
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocationNotice('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocating(false);
        setLocationNotice('Sorted by your live GPS location.');
      },
      () => {
        setLocating(false);
        setLocationNotice('Location access denied. Showing all local listings.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & GPS Bar */}
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-100">
            <Compass className="h-3.5 w-3.5 text-gold-500" />
            Nearby Discovery
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Explore Local Artisans & Shops
          </h1>
          <p className="mt-1 text-xs text-brand-100 sm:text-sm">
            {coords
              ? `Showing approximate distances from (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
              : 'Enable GPS to sort shops and products by nearest distance.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseGps}
          disabled={locating}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gold-500 px-4 py-3 text-sm font-bold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60"
        >
          <Navigation className="h-4 w-4" />
          {locating ? 'Detecting GPS...' : coords ? 'Refresh GPS' : 'Use My GPS'}
        </button>
      </div>

      {locationNotice && <p className="mt-3 text-xs font-semibold text-brand-700">{locationNotice}</p>}

      {/* Search, Tabs & Sort */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('common.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'products' ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-600'
              }`}
            >
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shops')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === 'shops' ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-600'
              }`}
            >
              Shops ({shops.length})
            </button>
          </div>

          {activeTab === 'products' && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-900">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-semibold text-ink-900 focus:outline-none"
                aria-label="Sort products"
              >
                <option value="nearby">Nearest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          )}

          {(appliedSearch || selectedCategory) && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => handleCategorySelect('')}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            !selectedCategory
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-200 bg-surface text-ink-600 hover:border-brand-500'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategorySelect(cat.slug)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat.slug
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-200 bg-surface text-ink-600 hover:border-brand-500 hover:text-brand-700'
            }`}
          >
            <span>{cat.icon || '🏺'}</span>
            <span>{isDevanagari ? cat.nameHi : cat.nameEn}</span>
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className="mt-6">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
            ))}
          </div>
        ) : activeTab === 'products' ? (
          products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center text-sm text-ink-600">
              No matching products found. Try clearing filters or searching another keyword.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                      {product.distanceKm != null && (
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-ink-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                          <MapPin className="h-3 w-3 text-gold-500" />
                          {product.distanceKm} km
                        </span>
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
                        <Link
                          to={`/shop/${product.shop?.slug || product.shopId}`}
                          className="mt-0.5 block truncate text-xs text-ink-600 hover:text-brand-600"
                        >
                          {product.shop?.name} • {product.unit}
                        </Link>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-extrabold text-ink-900">₹{product.price}</span>
                            {product.mrp && product.mrp > product.price && (
                              <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
                            )}
                          </div>
                          <span className="text-[11px] font-medium text-ink-600">
                            {outOfStock ? 'Sold out' : `${product.stock} left`}
                          </span>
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
          )
        ) : shops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center text-sm text-ink-600">
            No nearby shops found. Try a different search keyword.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => {
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
              return (
                <div
                  key={shop.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition hover:border-brand-500 hover:shadow-md"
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

                    <p className="mt-3 line-clamp-2 text-xs text-ink-600">{shop.description || shop.address}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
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
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">
                        {shop._count?.products ?? 0} products
                      </span>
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
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-gold-600" />
                      Maps
                    </a>
                    <Link
                      to={`/shop/${shop.slug}`}
                      className="ml-auto inline-flex items-center rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      {t('common.viewShop')} →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}