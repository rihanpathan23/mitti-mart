import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  Lock,
  MapPin,
  Navigation,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
  Zap,
} from 'lucide-react';
import { api, Category } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ExploreShop {
  id: string;
  ownerId?: string;
  owner?: { id?: string; name?: string };
  name: string;
  slug: string;
  description?: string | null;
  city: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
  upiQrUrl?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
  supportsPickup?: boolean;
  supportsDelivery?: boolean;
  distanceKm?: number | null;
  _count?: {
    products: number;
  };
}

interface ExploreProduct {
  id: string;
  shopId?: string;
  name: string;
  slug?: string;
  description?: string | null;
  price: number;
  mrp?: number | null;
  stock: number;
  unit: string;
  categoryId?: string;
  category?: Category | null;
  imageUrl?: string | null;
  images?: string[];
  isAvailable?: boolean;
  distanceKm?: number | null;
  shop?: ExploreShop | null;
}

type ViewMode = 'products' | 'shops';
type SortMode = 'nearest' | 'price_asc' | 'price_desc' | 'newest';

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
  if (!icon) return '🏷️';
  const key = icon.trim().toLowerCase();
  return ICON_EMOJI_MAP[key] || icon;
}

function getProductImage(product: ExploreProduct): string | null {
  if (Array.isArray(product.images) && product.images.length > 0 && product.images[0]) {
    return product.images[0];
  }
  return product.imageUrl || null;
}

function computeDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function isOwnShop(shop: ExploreShop, userId?: string, userShopId?: string): boolean {
  if (!userId && !userShopId) return false;
  if (userShopId && shop.id === userShopId) return true;
  if (userId && (shop.ownerId === userId || shop.owner?.id === userId)) return true;
  return false;
}

function isOwnProduct(product: ExploreProduct, userId?: string, userShopId?: string): boolean {
  if (!userId && !userShopId) return false;
  if (userShopId && (product.shopId === userShopId || product.shop?.id === userShopId)) return true;
  if (userId && (product.shop?.ownerId === userId || product.shop?.owner?.id === userId)) {
    return true;
  }
  return false;
}

export default function ExplorePage() {
  const { user, isAuthenticated } = useAuth();
  const cartApi = useCart() as {
    addItem?: (product: unknown, qty?: number) => void;
    addToCart?: (product: unknown, qty?: number) => void;
  };
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || '';
  const initialQuery = searchParams.get('search') || searchParams.get('q') || '';
  const initialTab = searchParams.get('tab') === 'shops' ? 'shops' : 'products';

  const [viewMode, setViewMode] = useState<ViewMode>(initialTab);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [appliedSearch, setAppliedSearch] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortMode>('nearest');

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('Showing All-India local artisans & shops.');
  const [locating, setLocating] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ExploreProduct[]>([]);
  const [shops, setShops] = useState<ExploreShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const fetchSeqRef = useRef(0);

  useEffect(() => {
    const urlCat = searchParams.get('category') || '';
    const urlSearch = searchParams.get('search') || searchParams.get('q') || '';
    const urlTab = searchParams.get('tab') === 'shops' ? 'shops' : 'products';
    setSelectedCategory(urlCat);
    setSearchInput(urlSearch);
    setAppliedSearch(urlSearch);
    setViewMode(urlTab);
  }, [searchParams]);

  const requestGps = useCallback((manual = false) => {
    if (!navigator.geolocation) {
      if (manual) setGpsStatus('GPS not supported in this browser. Showing All-India catalog.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
        });
        setGpsStatus('Sorted nearest first using your live GPS location.');
        setLocating(false);
      },
      () => {
        setGpsStatus('Showing All-India catalog (enable GPS to see exact distance).');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 180000 }
    );
  }, []);

  useEffect(() => {
    requestGps(false);
  }, [requestGps]);

  useEffect(() => {
    let active = true;
    api
      .get<{ categories: Category[] }>('/shops/categories')
      .then((res) => {
        if (active) setCategories(res.data.categories || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const reqId = ++fetchSeqRef.current;
    setLoading(true);
    setError(null);

    const prodParams = new URLSearchParams();
    prodParams.set('limit', '100');
    if (coords) {
      prodParams.set('lat', String(coords.lat));
      prodParams.set('lng', String(coords.lng));
    }

    const shopParams = new URLSearchParams();
    if (coords) {
      shopParams.set('lat', String(coords.lat));
      shopParams.set('lng', String(coords.lng));
    }

    Promise.all([
      api.get<{ products: ExploreProduct[] }>(`/products?${prodParams.toString()}`),
      api.get<{ shops: ExploreShop[] }>(`/shops?${shopParams.toString()}`),
    ])
      .then(([prodRes, shopRes]) => {
        if (reqId !== fetchSeqRef.current) return;
        setProducts(prodRes.data.products || []);
        setShops(shopRes.data.shops || []);
      })
      .catch((err) => {
        if (reqId !== fetchSeqRef.current) return;
        setError(err instanceof Error ? err.message : 'Failed to load marketplace items.');
      })
      .finally(() => {
        if (reqId === fetchSeqRef.current) {
          setLoading(false);
        }
      });
  }, [coords]);

  const filteredProducts = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    const catSlug = selectedCategory.trim().toLowerCase();
    const currentUserId = user?.id;
    const currentUserShopId = user?.shop?.id;

    const list = products
      .filter((p) => !isOwnProduct(p, currentUserId, currentUserShopId))
      .map((p) => {
        const computedDist =
          p.distanceKm ??
          (coords && p.shop?.latitude && p.shop?.longitude
            ? computeDistanceKm(coords.lat, coords.lng, p.shop.latitude, p.shop.longitude)
            : null);
        return { ...p, distanceKm: computedDist };
      })
      .filter((p) => {
        if (catSlug) {
          const pSlug = (p.category?.slug || '').toLowerCase();
          const pCatName = (p.category?.nameEn || '').toLowerCase();
          const pCatId = (p.categoryId || p.category?.id || '').toLowerCase();
          const matchesCat =
            pSlug === catSlug ||
            pCatId === catSlug ||
            pCatName.includes(catSlug.replace(/-/g, ' '));
          if (!matchesCat) return false;
        }

        if (q) {
          const haystack = [
            p.name,
            p.description || '',
            p.category?.nameEn || '',
            p.category?.nameHi || '',
            p.shop?.name || '',
            p.shop?.city || '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      });

    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'nearest') {
        const da = a.distanceKm ?? Number.POSITIVE_INFINITY;
        const db = b.distanceKm ?? Number.POSITIVE_INFINITY;
        if (da !== db) return da - db;
      }
      return 0;
    });
  }, [products, appliedSearch, selectedCategory, sortBy, coords, user]);

  const filteredShops = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    const currentUserId = user?.id;
    const currentUserShopId = user?.shop?.id;

    const list = shops
      .filter((s) => !isOwnShop(s, currentUserId, currentUserShopId))
      .map((s) => ({
        ...s,
        distanceKm:
          s.distanceKm ??
          (coords ? computeDistanceKm(coords.lat, coords.lng, s.latitude, s.longitude) : null),
      }))
      .filter((s) => {
        if (!q) return true;
        const haystack = [s.name, s.description || '', s.city, s.address].join(' ').toLowerCase();
        return haystack.includes(q);
      });

    if (sortBy === 'nearest') {
      list.sort(
        (a, b) =>
          (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY)
      );
    }
    return list;
  }, [shops, appliedSearch, sortBy, coords, user]);

  const updateUrlParams = (nextCat: string, nextSearch: string, nextTab: ViewMode) => {
    const params = new URLSearchParams();
    if (nextCat) params.set('category', nextCat);
    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextTab === 'shops') params.set('tab', 'shops');
    setSearchParams(params);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    updateUrlParams(selectedCategory, searchInput.trim(), viewMode);
  };

  const handleCategoryClick = (slug: string) => {
    const next = selectedCategory === slug ? '' : slug;
    setSelectedCategory(next);
    setViewMode('products');
    updateUrlParams(next, appliedSearch, 'products');
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSearchInput('');
    setAppliedSearch('');
    setSortBy('nearest');
    setSearchParams({});
  };

  const addProductToCartSafe = (product: ExploreProduct) => {
    const addFn = cartApi.addItem || cartApi.addToCart;
    if (addFn) {
      addFn(
        {
          ...product,
          imageUrl: getProductImage(product),
        },
        1
      );
    }
  };

  const handleAddToCart = (product: ExploreProduct) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addProductToCartSafe(product);
    setAddedProductId(product.id);
    window.setTimeout(() => {
      setAddedProductId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  const handleBuyNow = (product: ExploreProduct) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addProductToCartSafe(product);
    navigate('/cart');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-100">
              <Navigation className="h-3.5 w-3.5 text-gold-400" />
              All-India & Nearby Discovery
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Explore Local Artisans & Shops
            </h1>
            <p className="mt-1 text-xs text-brand-100 sm:text-sm">
              {coords
                ? `Showing distances from (${coords.lat}, ${coords.lng}) • All-India catalog`
                : 'Discover verified local artisans and businesses across India'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => requestGps(true)}
            disabled={locating}
            className="inline-flex items-center justify-center gap-1.5 self-start rounded-2xl bg-gold-500 px-4 py-2.5 text-xs font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60 sm:self-center"
          >
            <MapPin className="h-4 w-4" />
            {locating ? 'Updating GPS...' : 'Refresh GPS'}
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs font-semibold text-brand-700">{gpsStatus}</p>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-surface p-3.5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setAppliedSearch(e.target.value);
                }}
                placeholder="Search pottery, handmade shoes, spices, shops, or city..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-700"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setViewMode('products');
                  updateUrlParams(selectedCategory, appliedSearch, 'products');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  viewMode === 'products'
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                Products ({filteredProducts.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('shops');
                  updateUrlParams(selectedCategory, appliedSearch, 'shops');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  viewMode === 'shops'
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                Shops ({filteredShops.length})
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-ink-900 focus:border-brand-500 focus:outline-none"
            >
              <option value="nearest">Nearest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>

            {(selectedCategory || appliedSearch) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => handleCategoryClick('')}
          className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
            !selectedCategory
              ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
              : 'border-slate-200 bg-surface text-ink-700 hover:border-brand-300'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                isActive
                  ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                  : 'border-slate-200 bg-surface text-ink-700 hover:border-brand-300'
              }`}
            >
              {formatCategoryIcon(cat.icon)} {cat.nameEn}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : viewMode === 'products' ? (
        filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-200 bg-surface p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-extrabold text-ink-900">No matching products found</h2>
            <p className="mt-1 text-sm text-ink-600">
              Try clearing your filters or searching a different product name.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const imgSrc = getProductImage(product);
              const isAdded = addedProductId === product.id;
              const discountPct =
                product.mrp && product.mrp > product.price
                  ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                  : 0;

              return (
                <div
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <Link
                    to={product.shop?.slug ? `/shop/${product.shop.slug}` : '/explore'}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
                  >
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-4xl text-slate-400">
                        {formatCategoryIcon(product.category?.icon)}
                      </div>
                    )}

                    {discountPct > 0 && (
                      <span className="absolute left-2.5 top-2.5 rounded-lg bg-gold-500 px-2 py-0.5 text-[11px] font-extrabold text-ink-900 shadow-xs">
                        {discountPct}% OFF
                      </span>
                    )}

                    {product.distanceKm !== null && product.distanceKm !== undefined && (
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                        <MapPin className="h-3 w-3 text-gold-400" />
                        {product.distanceKm} km
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-bold text-brand-700">
                        {formatCategoryIcon(product.category?.icon)}{' '}
                        {product.category?.nameEn || 'Local Craft'}
                      </span>
                      {product.stock <= 5 && product.stock > 0 && (
                        <span className="shrink-0 font-bold text-amber-600">
                          Only {product.stock} left
                        </span>
                      )}
                    </div>

                    <Link
                      to={product.shop?.slug ? `/shop/${product.shop.slug}` : '/explore'}
                      className="mt-1 line-clamp-1 text-sm font-extrabold text-ink-900 hover:text-brand-700"
                    >
                      {product.name}
                    </Link>

                    {product.shop && (
                      <Link
                        to={`/shop/${product.shop.slug}`}
                        className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-600 hover:text-brand-700"
                      >
                        <Store className="h-3 w-3 shrink-0" />
                        <span className="truncate">{product.shop.name}</span>
                        {product.shop.isVerified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                        )}
                      </Link>
                    )}

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-ink-900">₹{product.price}</span>
                      <span className="text-xs text-ink-600">/ {product.unit}</span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
                      )}
                    </div>

                    <div className="mt-auto pt-4">
                      {!isAuthenticated ? (
                        <Link
                          to="/login"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 py-2 text-xs font-extrabold text-brand-700 transition hover:bg-brand-600 hover:text-white"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Login to Order
                        </Link>
                      ) : product.stock <= 0 ? (
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-400"
                        >
                          Out of Stock
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                              isAdded
                                ? 'border-brand-600 bg-brand-50 text-brand-700'
                                : 'border-slate-200 bg-white text-ink-900 hover:border-brand-500 hover:text-brand-700'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="h-3.5 w-3.5" />
                                Add
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleBuyNow(product)}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-gold-500 py-2 text-xs font-extrabold text-ink-900 shadow-2xs transition hover:bg-gold-600 hover:text-white"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            Buy Now
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredShops.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-200 bg-surface p-10 text-center">
          <Store className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-extrabold text-ink-900">No shops matched your search</h2>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
          >
            View All Shops
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredShops.map((shop) => (
            <Link
              key={shop.id}
              to={`/shop/${shop.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                {shop.imageUrl ? (
                  <img
                    src={shop.imageUrl}
                    alt={shop.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-gold-50 text-4xl">
                    🏪
                  </div>
                )}

                {shop.distanceKm !== null && shop.distanceKm !== undefined && (
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <MapPin className="h-3 w-3 text-gold-400" />
                    {shop.distanceKm} km away
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-base font-extrabold text-ink-900 group-hover:text-brand-700">
                    {shop.name}
                  </h3>
                  {shop.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" />}
                </div>
                <p className="mt-0.5 text-xs font-semibold text-ink-600">
                  {shop.city} • {shop._count?.products ?? 0} products
                </p>
                {shop.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">{shop.description}</p>
                )}
                <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                  {shop.supportsPickup && (
                    <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                      Store Pickup
                    </span>
                  )}
                  {shop.supportsDelivery && (
                    <span className="rounded-lg bg-gold-50 px-2 py-0.5 text-[11px] font-bold text-ink-900">
                      Local Delivery
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}