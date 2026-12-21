import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Lock,
  MapPin,
  Minus,
  Navigation,
  Phone,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

type FulfillmentType = 'DELIVERY' | 'PICKUP';
type PaymentMethod = 'COD' | 'UPI';

interface CartShopInfo {
  id?: string;
  name?: string;
  slug?: string;
  city?: string;
  address?: string;
  phone?: string;
  upiQrUrl?: string | null;
  latitude?: number;
  longitude?: number;
}

interface NormalizedCartItem {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  imageUrl: string | null;
  shop: CartShopInfo | null;
}

interface CartContextLike {
  items?: unknown[];
  updateQuantity?: (productId: string, quantity: number) => void;
  updateQty?: (productId: string, quantity: number) => void;
  removeItem?: (productId: string) => void;
  removeFromCart?: (productId: string) => void;
  clearCart?: () => void;
}

interface ProductWithShopResponse {
  id: string;
  shop?: CartShopInfo | null;
}

const MAX_SCREENSHOT_BYTES = 10 * 1024 * 1024;

async function optimizeScreenshotToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file for payment proof.');
  }
  if (file.size > MAX_SCREENSHOT_BYTES) {
    throw new Error('Payment screenshot must be under 10 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to read payment screenshot.'));
      el.src = objectUrl;
    });

    const maxDim = 1080;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not process screenshot.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/webp', 0.8);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function normalizeCartItem(raw: unknown): NormalizedCartItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const nested =
    record.product && typeof record.product === 'object'
      ? (record.product as Record<string, unknown>)
      : record;

  const productId = String(nested.id ?? record.productId ?? record.id ?? '');
  if (!productId) return null;

  const imgs = Array.isArray(nested.images) ? nested.images : [];
  const firstImg =
    typeof imgs[0] === 'string' && imgs[0]
      ? imgs[0]
      : typeof nested.imageUrl === 'string'
        ? nested.imageUrl
        : typeof record.imageUrl === 'string'
          ? record.imageUrl
          : null;

  const shopObj =
    nested.shop && typeof nested.shop === 'object'
      ? (nested.shop as CartShopInfo)
      : record.shop && typeof record.shop === 'object'
        ? (record.shop as CartShopInfo)
        : null;

  return {
    productId,
    name: String(nested.name ?? record.name ?? 'Artisan Product'),
    price: Number(nested.price ?? record.price ?? 0),
    unit: String(nested.unit ?? record.unit ?? 'piece'),
    quantity: Math.max(1, Number(record.quantity ?? 1)),
    imageUrl: firstImg,
    shop: shopObj,
  };
}

function buildGoogleMapsUrl(shop: CartShopInfo): string {
  if (
    typeof shop.latitude === 'number' &&
    typeof shop.longitude === 'number' &&
    !Number.isNaN(shop.latitude) &&
    !Number.isNaN(shop.longitude)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
  }
  const text = [shop.name, shop.address, shop.city, 'India'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text || 'India')}`;
}

export default function CartPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const cartApi = useCart() as unknown as CartContextLike;

  const rawItems = useMemo<NormalizedCartItem[]>(() => {
    const rawList = Array.isArray(cartApi.items) ? cartApi.items : [];
    return rawList
      .map(normalizeCartItem)
      .filter((item): item is NormalizedCartItem => item !== null);
  }, [cartApi.items]);

  const [resolvedShopMap, setResolvedShopMap] = useState<Record<string, CartShopInfo>>({});
  const [loadingShops, setLoadingShops] = useState(false);

  useEffect(() => {
    const missingShopItems = rawItems.filter(
      (item) =>
        !resolvedShopMap[item.productId] &&
        (!item.shop ||
          !item.shop.address ||
          item.shop.latitude === undefined ||
          item.shop.upiQrUrl === undefined)
    );

    if (missingShopItems.length === 0) return;

    let active = true;
    setLoadingShops(true);

    api
      .get<{ products: ProductWithShopResponse[] }>('/products?limit=100')
      .then((res) => {
        if (!active) return;
        const products = res.data.products || [];
        const nextMap: Record<string, CartShopInfo> = {};
        for (const item of missingShopItems) {
          const found = products.find((p) => p.id === item.productId);
          if (found?.shop) {
            nextMap[item.productId] = found.shop;
          }
        }
        if (Object.keys(nextMap).length > 0) {
          setResolvedShopMap((prev) => ({ ...prev, ...nextMap }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingShops(false);
      });

    return () => {
      active = false;
    };
  }, [rawItems, resolvedShopMap]);

  const items = useMemo<NormalizedCartItem[]>(
    () =>
      rawItems.map((item) => ({
        ...item,
        shop: resolvedShopMap[item.productId]
          ? { ...(item.shop || {}), ...resolvedShopMap[item.productId] }
          : item.shop,
      })),
    [rawItems, resolvedShopMap]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const cartShops = useMemo<CartShopInfo[]>(() => {
    const map = new Map<string, CartShopInfo>();
    for (const item of items) {
      if (item.shop) {
        const key = item.shop.id || item.shop.slug || item.shop.name || item.productId;
        if (!map.has(key)) {
          map.set(key, item.shop);
        }
      }
    }
    return Array.from(map.values());
  }, [items]);

  const shopsWithQr = useMemo(
    () => cartShops.filter((s) => Boolean(s.upiQrUrl)),
    [cartShops]
  );

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [paymentScreenshotUrl, setPaymentScreenshotUrl] = useState('');
  const [optimizingScreenshot, setOptimizingScreenshot] = useState(false);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [mapsModalShop, setMapsModalShop] = useState<CartShopInfo | null>(null);
  const [resolvingMap, setResolvingMap] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<{
    orderNumber?: string;
    fulfillmentType: FulfillmentType;
    shops: CartShopInfo[];
  } | null>(null);

  useEffect(() => {
    if (user?.phone && !customerPhone) setCustomerPhone(user.phone);
    if (user?.address && !deliveryAddress) setDeliveryAddress(user.address);
  }, [user, customerPhone, deliveryAddress]);

  const handleQtyChange = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      const rm = cartApi.removeItem || cartApi.removeFromCart;
      rm?.(productId);
      return;
    }
    const upd = cartApi.updateQuantity || cartApi.updateQty;
    upd?.(productId, nextQty);
  };

  const handleRemove = (productId: string) => {
    const rm = cartApi.removeItem || cartApi.removeFromCart;
    rm?.(productId);
  };

  const handleSelectPickup = () => {
    setFulfillmentType('PICKUP');
    setError(null);
    if (cartShops.length > 0) {
      setMapsModalShop(cartShops[0]);
    } else if (items.length > 0) {
      setMapsModalShop({ name: items[0].name });
    }
  };

  const handleScreenshotUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOptimizingScreenshot(true);
    setError(null);
    try {
      const optimized = await optimizeScreenshotToDataUrl(file);
      setPaymentScreenshotUrl(optimized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process payment screenshot.');
    } finally {
      setOptimizingScreenshot(false);
      e.target.value = '';
    }
  };

  const handleAllowOpenGoogleMaps = async () => {
    if (!mapsModalShop) return;
    let targetShop = mapsModalShop;

    if (
      (targetShop.latitude === undefined || targetShop.longitude === undefined) &&
      (targetShop.slug || targetShop.id)
    ) {
      setResolvingMap(true);
      try {
        const res = await api.get<{ shop: CartShopInfo }>(
          `/shops/${targetShop.slug || targetShop.id}`
        );
        if (res.data.shop) {
          targetShop = { ...targetShop, ...res.data.shop };
        }
      } catch {
      } finally {
        setResolvingMap(false);
      }
    }

    const url = buildGoogleMapsUrl(targetShop);
    setMapsModalShop(null);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerPhone.trim()) {
      setError('Please enter your contact mobile number.');
      return;
    }

    if (fulfillmentType === 'DELIVERY' && !deliveryAddress.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    if (fulfillmentType === 'DELIVERY' && paymentMethod === 'UPI' && !paymentScreenshotUrl) {
      setError('Please scan the seller UPI QR and upload your payment screenshot.');
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmPlaceOrder = async () => {
    setPlacingOrder(true);
    setError(null);

    const shopsSnapshot = [...cartShops];

    try {
      const cleanAddress =
        fulfillmentType === 'DELIVERY' ? deliveryAddress.trim() : 'Store Pickup by Customer';

      const res = await api.post<{ order?: { orderNumber?: string } }>('/orders', {
        fulfillmentType,
        paymentMethod: fulfillmentType === 'PICKUP' ? 'COD' : paymentMethod,
        paymentScreenshotUrl:
          fulfillmentType === 'DELIVERY' && paymentMethod === 'UPI'
            ? paymentScreenshotUrl
            : undefined,
        customerPhone: customerPhone.trim(),
        shippingAddress: cleanAddress,
        deliveryAddress: cleanAddress,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      cartApi.clearCart?.();
      setPaymentScreenshotUrl('');
      setShowConfirmModal(false);
      setPlacedOrder({
        orderNumber: res.data.order?.orderNumber,
        fulfillmentType,
        shops: shopsSnapshot,
      });

      if (fulfillmentType === 'PICKUP' && shopsSnapshot.length > 0) {
        setMapsModalShop(shopsSnapshot[0]);
      }
    } catch (err) {
      setShowConfirmModal(false);
      setError(err instanceof Error ? err.message : 'Failed to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Sign In to Access Cart</h1>
          <p className="mt-1.5 text-sm text-ink-600">
            Please log in to add products to your cart, choose Store Pickup or Delivery, and place
            orders.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-700"
            >
              Sign In Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-ink-900 hover:bg-slate-50"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-3xl border border-brand-200 bg-surface p-8 shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-ink-900">Order Confirmed!</h1>
          {placedOrder.orderNumber && (
            <p className="mt-1 text-xs font-extrabold uppercase tracking-wide text-brand-700">
              Order #{placedOrder.orderNumber}
            </p>
          )}
          <p className="mt-2 text-sm text-ink-600">
            {placedOrder.fulfillmentType === 'PICKUP'
              ? 'Your Store Pickup order is confirmed. Open the exact shop location in Google Maps below.'
              : 'Your order has been shared with the local artisan. Check My Orders for expected delivery date.'}
          </p>

          {placedOrder.fulfillmentType === 'PICKUP' && placedOrder.shops.length > 0 && (
            <div className="mt-5 space-y-2 rounded-2xl bg-slate-50 p-4 text-left">
              <p className="text-xs font-extrabold uppercase tracking-wide text-ink-600">
                Pickup Shop Location
              </p>
              {placedOrder.shops.map((s, idx) => (
                <div
                  key={`${s.id || s.name || idx}`}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-extrabold text-ink-900">{s.name || 'Local Shop'}</p>
                    <p className="text-xs text-ink-600">
                      {[s.address, s.city].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMapsModalShop(s)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-brand-700"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open in Google Maps
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-700"
            >
              View My Orders
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-ink-900 hover:bg-slate-50"
            >
              Explore More
            </Link>
          </div>
        </div>

        {mapsModalShop && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-6 text-left shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                    <Navigation className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-ink-900">Open Google Maps?</h3>
                    <p className="text-xs text-ink-600">
                      Allow permission to view the pickup shop&apos;s exact location
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMapsModalShop(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-xs text-ink-700">
                <p className="font-extrabold text-ink-900">
                  {mapsModalShop.name || 'Artisan Shop'}
                </p>
                <p className="mt-1">
                  {[mapsModalShop.address, mapsModalShop.city].filter(Boolean).join(', ') ||
                    'Verified MITTI MART Store'}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setMapsModalShop(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-600 hover:bg-slate-50"
                >
                  Not Now
                </button>
                <button
                  type="button"
                  disabled={resolvingMap}
                  onClick={() => void handleAllowOpenGoogleMaps()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {resolvingMap ? 'Loading Location...' : 'Allow & Open Maps'}
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-dashed border-slate-200 bg-surface p-10">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-400" />
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Your Cart is Empty</h1>
          <p className="mt-1 text-sm text-ink-600">
            Discover handcrafted goods, pottery, spices, and local products from Indian artisans.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-700"
          >
            Start Exploring
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">Your Cart</h1>
          <p className="text-xs text-ink-600">
            {items.length} {items.length === 1 ? 'item' : 'items'} ready for checkout
          </p>
        </div>
        <Link to="/explore" className="text-xs font-bold text-brand-700 hover:underline">
          + Add More Items
        </Link>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl">🛍️</div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-extrabold text-ink-900">{item.name}</h2>
                {item.shop?.name && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-600">
                    <Store className="h-3 w-3 text-brand-600" />
                    {item.shop.name}
                    {item.shop.city ? ` • ${item.shop.city}` : ''}
                  </p>
                )}
                <p className="mt-1 text-sm font-extrabold text-brand-700">
                  ₹{item.price}{' '}
                  <span className="text-xs font-medium text-ink-600">/ {item.unit}</span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="px-2.5 py-1.5 text-ink-700 hover:text-brand-700"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[28px] text-center text-xs font-extrabold text-ink-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="px-2.5 py-1.5 text-ink-700 hover:text-brand-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="min-w-[68px] text-right text-sm font-extrabold text-ink-900">
                  ₹{item.price * item.quantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleRemove(item.productId)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCheckoutSubmit}
          className="h-fit rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm"
        >
          <h2 className="text-lg font-extrabold text-ink-900">Checkout Details</h2>

          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              How would you like to receive your order?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setFulfillmentType('DELIVERY');
                  setError(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-extrabold transition ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-2xs'
                    : 'border-slate-200 bg-white text-ink-600 hover:border-slate-300'
                }`}
              >
                <Truck className="h-4 w-4" />
                Home Delivery
              </button>

              <button
                type="button"
                onClick={handleSelectPickup}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-xs font-extrabold transition ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-2xs'
                    : 'border-slate-200 bg-white text-ink-600 hover:border-slate-300'
                }`}
              >
                <Store className="h-4 w-4" />
                Store Pickup
              </button>
            </div>
          </div>

          {fulfillmentType === 'PICKUP' && (
            <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                <div className="text-xs text-brand-900">
                  <p className="font-extrabold">Direct Store Pickup</p>
                  <p className="mt-0.5 text-brand-800">
                    Visit the shop directly to inspect and collect your order. Pay at the shop — no
                    delivery charges.
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2 border-t border-brand-200/70 pt-3">
                {loadingShops && cartShops.length === 0 ? (
                  <p className="text-xs font-semibold text-brand-700">Loading shop location...</p>
                ) : cartShops.length > 0 ? (
                  cartShops.map((shop, idx) => (
                    <div
                      key={`${shop.id || shop.name || idx}`}
                      className="flex flex-col gap-2 rounded-xl bg-white p-3 shadow-2xs"
                    >
                      <div>
                        <p className="text-xs font-extrabold text-ink-900">
                          {shop.name || 'Local Shop'}
                        </p>
                        <p className="text-[11px] text-ink-600">
                          {[shop.address, shop.city].filter(Boolean).join(', ') ||
                            'Tap below to open exact shop location'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMapsModalShop(shop)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-brand-700"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Open Shop Location in Google Maps
                      </button>
                    </div>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setMapsModalShop({
                        name: items[0]?.name || 'MITTI MART Shop',
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-brand-700"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open Shop Location in Google Maps
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {fulfillmentType === 'DELIVERY' && (
            <>
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                  Delivery Address
                </label>
                <textarea
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House no., street, landmark, city, pincode"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('COD');
                      setError(null);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      paymentMethod === 'COD'
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-ink-600 hover:border-slate-300'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('UPI');
                      setError(null);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      paymentMethod === 'UPI'
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-ink-600 hover:border-slate-300'
                    }`}
                  >
                    Pay with UPI QR
                  </button>
                </div>
              </div>

              {paymentMethod === 'UPI' && (
                <div className="mt-4 space-y-3 rounded-2xl border border-gold-300 bg-gold-50/50 p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-ink-900">
                    <QrCode className="h-4 w-4 text-gold-600" />
                    Scan Seller UPI QR &amp; Upload Screenshot
                  </div>

                  {loadingShops && shopsWithQr.length === 0 ? (
                    <p className="text-xs text-ink-600">Loading seller UPI QR...</p>
                  ) : shopsWithQr.length > 0 ? (
                    <div className="space-y-3">
                      {shopsWithQr.map((shop, idx) => (
                        <div
                          key={`${shop.id || idx}`}
                          className="rounded-xl border border-slate-200 bg-white p-3 text-center"
                        >
                          <p className="text-xs font-extrabold text-ink-900">{shop.name}</p>
                          <img
                            src={shop.upiQrUrl!}
                            alt={`${shop.name || 'Seller'} UPI QR`}
                            className="mx-auto mt-2 max-h-48 w-full object-contain"
                          />
                          <p className="mt-1.5 text-[11px] font-semibold text-brand-700">
                            Pay ₹{subtotal} directly to the seller
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-white p-3 text-xs text-amber-800">
                      This seller has not uploaded a UPI QR yet. You can choose Cash on Delivery or
                      contact the seller directly.
                    </p>
                  )}

                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-ink-700">
                      Upload Payment Screenshot (Required)
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-300 bg-white px-3 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50">
                      <ImagePlus className="h-4 w-4" />
                      {optimizingScreenshot
                        ? 'Processing Screenshot...'
                        : paymentScreenshotUrl
                          ? 'Change Payment Screenshot'
                          : 'Upload Payment Screenshot'}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={optimizingScreenshot}
                        onChange={(e) => void handleScreenshotUpload(e)}
                        className="hidden"
                      />
                    </label>

                    {paymentScreenshotUrl && (
                      <div className="relative mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                        <img
                          src={paymentScreenshotUrl}
                          alt="Payment screenshot preview"
                          className="mx-auto max-h-36 w-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setPaymentScreenshotUrl('')}
                          aria-label="Remove payment screenshot"
                          className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>Items Subtotal</span>
              <span className="font-bold text-ink-900">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-ink-600">
              <span>{fulfillmentType === 'PICKUP' ? 'Store Pickup' : 'Delivery'}</span>
              <span className="font-bold text-brand-700">FREE</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-ink-900">
              <span>Total</span>
              <span>₹{subtotal}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placingOrder || optimizingScreenshot}
            className="mt-5 w-full rounded-xl bg-gold-500 py-3 text-sm font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60"
          >
            {fulfillmentType === 'PICKUP'
              ? 'Confirm Store Pickup Order'
              : 'Proceed to Place Order'}
          </button>
        </form>
      </div>

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-ink-900">Confirm Your Order</h3>
                  <p className="text-xs text-ink-600">Review details before confirming</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-xs text-ink-700">
              <div className="flex justify-between">
                <span>Items:</span>
                <span className="font-bold text-ink-900">{items.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Mode:</span>
                <span className="font-bold text-brand-700">
                  {fulfillmentType === 'PICKUP' ? 'Store Pickup' : 'Home Delivery'}
                </span>
              </div>
              {fulfillmentType === 'DELIVERY' && (
                <div className="flex justify-between">
                  <span>Payment:</span>
                  <span className="font-bold text-ink-900">
                    {paymentMethod === 'COD' ? 'Cash on Delivery' : 'UPI QR (Screenshot Attached)'}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-ink-900">
                <span>Total Amount:</span>
                <span>₹{subtotal}</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={placingOrder}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={placingOrder}
                onClick={() => void handleConfirmPlaceOrder()}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {placingOrder ? 'Placing Order...' : 'Yes, Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {mapsModalShop && (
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
                  <p className="text-xs text-ink-600">
                    Allow permission to view the pickup shop&apos;s exact location
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMapsModalShop(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-xs text-ink-700">
              <p className="font-extrabold text-ink-900">
                {mapsModalShop.name || 'Artisan Shop'}
              </p>
              <p className="mt-1">
                {[mapsModalShop.address, mapsModalShop.city].filter(Boolean).join(', ') ||
                  'Verified MITTI MART Store'}
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMapsModalShop(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resolvingMap}
                onClick={() => void handleAllowOpenGoogleMaps()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {resolvingMap ? 'Loading Location...' : 'Allow & Open Maps'}
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}