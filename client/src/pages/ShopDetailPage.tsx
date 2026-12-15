import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ExternalLink,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
  Zap,
} from 'lucide-react';
import { api, Category } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ShopDetailProduct {
  id: string;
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
}

interface ShopDetail {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  phone: string;
  whatsapp?: string | null;
  address: string;
  city: string;
  pincode?: string | null;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  deliveryRadiusKm: number;
  isVerified?: boolean;
  distanceKm?: number | null;
  owner?: {
    id: string;
    name: string;
  };
  products: ShopDetailProduct[];
}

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

function getProductImages(product: ShopDetailProduct): string[] {
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images.filter(Boolean);
  }
  return product.imageUrl ? [product.imageUrl] : [];
}

function buildGoogleMapsUrl(shop: ShopDetail): string {
  if (shop.latitude && shop.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
  }
  const query = encodeURIComponent(`${shop.name}, ${shop.address}, ${shop.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export default function ShopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const cartApi = useCart() as {
    addItem?: (product: unknown, qty?: number) => void;
    addToCart?: (product: unknown, qty?: number) => void;
  };

  const [shop, setShop] = useState<ShopDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [activeImageMap, setActiveImageMap] = useState<Record<string, number>>({});
  const [showMapsModal, setShowMapsModal] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);

    const fetchShop = (lat?: number, lng?: number) => {
      const qs =
        lat !== undefined && lng !== undefined ? `?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}` : '';
      api
        .get<{ shop: ShopDetail }>(`/shops/${slug}${qs}`)
        .then((res) => {
          if (active) setShop(res.data.shop || null);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Failed to load shop.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    // Fetch immediately without blocking on GPS so page loads fast
    fetchShop();

    return () => {
      active = false;
    };
  }, [slug]);

  const addProductToCartSafe = (product: ShopDetailProduct) => {
    if (!shop) return;
    const addFn = cartApi.addItem || cartApi.addToCart;
    if (!addFn) return;

    const imgs = getProductImages(product);
    addFn(
      {
        ...product,
        shopId: shop.id,
        imageUrl: imgs[0] || null,
        shop: {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          city: shop.city,
          address: shop.address,
          phone: shop.phone,
          latitude: shop.latitude,
          longitude: shop.longitude,
          supportsPickup: shop.supportsPickup,
          supportsDelivery: shop.supportsDelivery,
        },
      },
      1
    );
  };

  const handleAddToCart = (product: ShopDetailProduct) => {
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

  const handleBuyNow = (product: ShopDetailProduct) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addProductToCartSafe(product);
    navigate('/cart');
  };

  const handleOpenGoogleMaps = () => {
    if (!shop) return;
    const url = buildGoogleMapsUrl(shop);
    setShowMapsModal(false);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-52 animate-pulse rounded-3xl bg-slate-200" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <Store className="mx-auto h-12 w-12 text-slate-400" />
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">
            {error || 'Shop not found'}
          </h1>
          <Link
            to="/explore"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const whatsappDigits = (shop.whatsapp || shop.phone || '').replace(/\D/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}`
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Explore
      </Link>

      {/* Shop Header Card */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm">
        <div className="grid lg:grid-cols-3">
          <div className="relative aspect-[16/10] bg-slate-100 lg:aspect-auto">
            {shop.imageUrl ? (
              <img
                src={shop.imageUrl}
                alt={shop.name}
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[200px] w-full items-center justify-center bg-gradient-to-br from-brand-50 to-gold-50 text-6xl">
                🏪
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-2 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">{shop.name}</h1>
                {shop.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                    <BadgeCheck className="h-4 w-4 text-brand-600" />
                    Verified Artisan
                  </span>
                )}
              </div>

              <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  {shop.address}, {shop.city}
                  {shop.pincode ? ` - ${shop.pincode}` : ''}
                </span>
              </p>

              {shop.description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{shop.description}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {shop.supportsPickup && (
                  <span className="rounded-xl bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                    ✓ Store Pickup Available
                  </span>
                )}
                {shop.supportsDelivery && (
                  <span className="rounded-xl bg-gold-50 px-3 py-1 text-xs font-bold text-ink-900">
                    ✓ Local Delivery ({shop.deliveryRadiusKm} km)
                  </span>
                )}
                {shop.owner?.name && (
                  <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-ink-600">
                    Artisan: {shop.owner.name}
                  </span>
                )}
              </div>
            </div>

            {/* Direct Contact & Maps Actions */}
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-slate-100 pt-5">
              <a
                href={`tel:${shop.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-brand-700"
              >
                <Phone className="h-3.5 w-3.5" />
                Call Shop
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}

              <button
                type="button"
                onClick={() => setShowMapsModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-extrabold text-brand-700 transition hover:bg-brand-100"
              >
                <Navigation className="h-3.5 w-3.5" />
                Shop Location (Google Maps)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Shop Products Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-ink-900">
            Products from {shop.name} ({shop.products.length})
          </h2>
        </div>

        {shop.products.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-slate-200 bg-surface p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-ink-600">
              This shop has not listed any products yet.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shop.products.map((product) => {
              const imgs = getProductImages(product);
              const activeIdx = activeImageMap[product.id] ?? 0;
              const displayImg = imgs[activeIdx] || imgs[0] || null;
              const isAdded = addedProductId === product.id;
              const discountPct =
                product.mrp && product.mrp > product.price
                  ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                  : 0;

              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {displayImg ? (
                      <img
                        src={displayImg}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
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
                  </div>

                  {/* Multi-image mini thumbnails */}
                  {imgs.length > 1 && (
                    <div className="flex gap-1.5 border-b border-slate-100 bg-slate-50 px-3 py-2">
                      {imgs.map((img, i) => (
                        <button
                          key={`${product.id}-thumb-${i}`}
                          type="button"
                          onClick={() =>
                            setActiveImageMap((prev) => ({ ...prev, [product.id]: i }))
                          }
                          className={`h-9 w-9 overflow-hidden rounded-lg border-2 ${
                            activeIdx === i ? 'border-brand-600' : 'border-transparent opacity-70'
                          }`}
                        >
                          <img src={img} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[11px] font-bold text-brand-700">
                      {formatCategoryIcon(product.category?.icon)}{' '}
                      {product.category?.nameEn || 'Local Craft'}
                    </span>

                    <h3 className="mt-1 line-clamp-1 text-sm font-extrabold text-ink-900">
                      {product.name}
                    </h3>

                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-ink-900">₹{product.price}</span>
                      <span className="text-xs text-ink-600">/ {product.unit}</span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
                      )}
                    </div>

                    {/* Ordering Actions: Login-Gated Add to Cart + Direct Buy Now */}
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
                                Add to Cart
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
        )}
      </section>

      {/* Google Maps Permission Modal */}
      {showMapsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Navigation className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-ink-900">Open Google Maps?</h3>
                  <p className="text-xs text-ink-600">Permission to view shop directions</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMapsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-xs text-ink-700">
              <p className="font-extrabold text-ink-900">{shop.name}</p>
              <p className="mt-1">
                {shop.address}, {shop.city}
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowMapsModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleOpenGoogleMaps}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-700"
              >
                Allow & Open Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}