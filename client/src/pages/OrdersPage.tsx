import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  LogIn,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { api, Order, OrderItemStatus } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type OrderProductMeta = NonNullable<Order['items'][number]['product']> & {
  description?: string | null;
  mrp?: number | null;
};

type OrderItemWithMeta = Omit<Order['items'][number], 'product'> & {
  product?: OrderProductMeta | null;
  expectedDeliveryDate?: string | null;
};

type OrderWithMeta = Omit<Order, 'items'> & {
  paymentScreenshotUrl?: string | null;
  items: OrderItemWithMeta[];
};

type SelectedProductModalState = {
  item: OrderItemWithMeta;
  orderNumber: string;
};

interface SavedReview {
  rating: number;
  comment: string;
  updatedAt: string;
}

const REVIEWS_STORAGE_KEY = 'mitti_mart_reviews_v1';

const STATUS_BADGE: Record<OrderItemStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Pending Confirmation',
    className: 'bg-gold-50 text-gold-600 border-gold-500/30',
  },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'bg-brand-50 text-brand-700 border-brand-500/30',
  },
  READY: {
    label: 'Ready for Pickup / Dispatch',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  DELIVERED: {
    label: 'Delivered',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-red-50 text-red-600 border-red-200',
  },
};

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

function formatDeliveryDate(rawDate: string): string {
  const parsed = new Date(`${rawDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function toWhatsAppNumber(raw?: string | null): string {
  const clean = (raw || '').replace(/[^0-9]/g, '');
  return clean.length === 10 ? `91${clean}` : clean;
}

function readSavedReviews(): Record<string, SavedReview> {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedReview>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function OrdersPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<SelectedProductModalState | null>(null);

  const [savedReviews, setSavedReviews] = useState<Record<string, SavedReview>>(() =>
    readSavedReviews()
  );
  const [ratingTarget, setRatingTarget] = useState<{
    item: OrderItemWithMeta;
    orderNumber: string;
  } | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<{ orders: OrderWithMeta[] }>('/orders/my-orders');
        if (active) setOrders(res.data.orders || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load orders.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadOrders();
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  const openRatingModal = (item: OrderItemWithMeta, orderNumber: string) => {
    const key = `${orderNumber}:${item.product?.id || item.id}`;
    const existing = savedReviews[key];
    setRatingTarget({ item, orderNumber });
    setRatingValue(existing?.rating ?? 5);
    setHoverRating(0);
    setReviewComment(existing?.comment ?? '');
    setReviewFeedback('');
  };

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!ratingTarget) return;

    setSubmittingReview(true);
    setReviewFeedback('');

    const { item, orderNumber } = ratingTarget;
    const productId = item.product?.id || item.id;
    const key = `${orderNumber}:${productId}`;
    const nextEntry: SavedReview = {
      rating: ratingValue,
      comment: reviewComment.trim(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await api.post('/reviews', {
        productId,
        orderItemId: item.id,
        rating: ratingValue,
        comment: reviewComment.trim() || undefined,
      });
    } catch {
      // Fallback to local persistence if backend review route is not mounted yet.
    }

    const updated = { ...savedReviews, [key]: nextEntry };
    setSavedReviews(updated);
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors.
    }

    setSubmittingReview(false);
    setRatingTarget(null);
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Package className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Sign in to View Orders</h1>
          <p className="mt-1 text-sm text-ink-600">
            Track your local artisan orders, delivery dates, and seller contact details.
          </p>
          <Link
            to="/login"
            state={{ from: '/orders' }}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const modalItem = selectedProduct?.item ?? null;
  const modalBadge = modalItem
    ? STATUS_BADGE[modalItem.status] || STATUS_BADGE.PENDING
    : null;
  const modalWaNumber = modalItem
    ? toWhatsAppNumber(modalItem.shop?.whatsapp || modalItem.shop?.phone)
    : '';
  const modalMrp = modalItem?.product?.mrp;
  const hasDiscount =
    typeof modalMrp === 'number' &&
    modalItem &&
    modalMrp > modalItem.unitPrice;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">My Orders</h1>
          <p className="mt-1 text-xs text-ink-600 sm:text-sm">
            Track live fulfillment status and expected delivery dates from each local seller
          </p>
        </div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Shop More
        </Link>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-surface p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-base font-bold text-ink-900">No orders placed yet</h2>
          <p className="mt-1 text-xs text-ink-600">
            Browse nearby shops and add handcrafted products to your cart.
          </p>
          <Link
            to="/explore"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            Explore Nearby
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-brand-700">
                      {order.orderNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                      {order.fulfillmentType === 'DELIVERY' ? (
                        <Truck className="h-3 w-3" />
                      ) : (
                        <Package className="h-3 w-3" />
                      )}
                      {order.fulfillmentType}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-gold-50 px-2 py-0.5 text-[11px] font-semibold text-gold-600">
                      <CreditCard className="h-3 w-3" />
                      {order.paymentMethod === 'ONLINE' ? 'UPI QR Direct' : 'Cash on Delivery'}
                    </span>
                    {order.paymentScreenshotUrl && (
                      <button
                        type="button"
                        onClick={() => setViewingProofUrl(order.paymentScreenshotUrl!)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <Eye className="h-3 w-3" />
                        Payment Proof
                      </button>
                    )}
                  </div>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-600">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {order.shippingAddress && (
                      <span className="inline-flex items-center gap-1">
                        • <MapPin className="h-3 w-3 text-gold-600" /> {order.shippingAddress}
                      </span>
                    )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-ink-600">Order Total</p>
                  <p className="text-lg font-extrabold text-ink-900">₹{order.totalAmount}</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {order.items.map((item) => {
                  const badge = STATUS_BADGE[item.status] || STATUS_BADGE.PENDING;
                  const waNumber = toWhatsAppNumber(item.shop?.whatsapp || item.shop?.phone);
                  const reviewKey = `${order.orderNumber}:${item.product?.id || item.id}`;
                  const existingReview = savedReviews[reviewKey];

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedProduct({ item, orderNumber: order.orderNumber })
                          }
                          className="group flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-2xl transition hover:border-brand-500"
                          title={`View ${item.product?.name || 'Product'} details`}
                        >
                          {item.product?.imageUrl ? (
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              className="h-full w-full object-cover transition group-hover:scale-105"
                            />
                          ) : (
                            '🏺'
                          )}
                        </button>
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedProduct({ item, orderNumber: order.orderNumber })
                            }
                            className="inline-flex items-center gap-1.5 text-left text-sm font-bold text-ink-900 transition hover:text-brand-700 hover:underline"
                          >
                            <span>{item.product?.name || 'Product'}</span>
                            <Eye className="h-3.5 w-3.5 text-brand-600" />
                          </button>
                          <p className="text-xs text-ink-600">
                            Qty: {item.quantity} ({item.product?.unit || 'unit'}) × ₹
                            {item.unitPrice} ={' '}
                            <span className="font-bold text-ink-900">
                              ₹{item.quantity * item.unitPrice}
                            </span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            {item.shop && (
                              <Link
                                to={`/shop/${item.shop.slug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                              >
                                <Store className="h-3 w-3" />
                                {item.shop.name}
                              </Link>
                            )}
                            {item.expectedDeliveryDate &&
                              item.status !== 'CANCELLED' &&
                              item.status !== 'DELIVERED' && (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                  <CalendarCheck className="h-3 w-3" />
                                  Expected Delivery: {formatDeliveryDate(item.expectedDeliveryDate)}
                                </span>
                              )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${badge.className}`}
                        >
                          {item.status === 'DELIVERED' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : item.status === 'CANCELLED' ? (
                            <XCircle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {badge.label}
                        </span>

                        {item.status === 'DELIVERED' && (
                          <button
                            type="button"
                            onClick={() => openRatingModal(item, order.orderNumber)}
                            className="inline-flex items-center gap-1 rounded-xl border border-gold-400 bg-gold-50 px-2.5 py-1.5 text-xs font-bold text-ink-900 transition hover:bg-gold-100"
                          >
                            <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                            {existingReview ? `Rated ${existingReview.rating}/5` : 'Rate Product'}
                          </button>
                        )}

                        {item.shop?.phone && (
                          <a
                            href={`tel:${item.shop.phone}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-ink-900 hover:border-brand-500"
                            title="Call Seller"
                          >
                            <Phone className="h-3.5 w-3.5 text-brand-600" />
                          </a>
                        )}
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Hello ${item.shop?.name || 'Seller'}, I need an update regarding my MITTI MART order ${order.orderNumber}.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-ink-900 hover:border-brand-500"
                            title="WhatsApp Seller"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-gold-600" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {ratingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setRatingTarget(null)}
        >
          <form
            onSubmit={(e) => void handleSaveReview(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                  Delivered Product Rating
                </p>
                <h3 className="text-base font-extrabold text-ink-900">
                  {ratingTarget.item.product?.name || 'Product'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
                aria-label="Close rating modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 py-4">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const activeStar = star <= (hoverRating || ratingValue);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRatingValue(star)}
                      aria-label={`Rate ${star} stars`}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          activeStar
                            ? 'fill-gold-500 text-gold-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-xs font-extrabold text-ink-900">
                {ratingValue} / 5 — {RATING_LABELS[ratingValue]}
              </p>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Review (Optional)
              </label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share quality, packaging, or delivery experience..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            {reviewFeedback && (
              <p className="mt-2 text-xs font-semibold text-red-600">{reviewFeedback}</p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-ink-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        </div>
      )}

      {modalItem && modalBadge && selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                  Order {selectedProduct.orderNumber}
                </p>
                <h3 className="text-base font-extrabold text-ink-900">
                  {modalItem.product?.name || 'Product Details'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
                aria-label="Close product details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3">
                {modalItem.product?.imageUrl ? (
                  <img
                    src={modalItem.product.imageUrl}
                    alt={modalItem.product.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-6xl">🏺</span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-ink-900">
                    ₹{modalItem.unitPrice}
                  </span>
                  <span className="text-xs font-medium text-ink-600">
                    per {modalItem.product?.unit || 'unit'}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-slate-400 line-through">₹{modalMrp}</span>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${modalBadge.className}`}
                >
                  {modalBadge.label}
                </span>
              </div>

              {modalItem.product?.description && (
                <p className="text-sm leading-relaxed text-ink-600">
                  {modalItem.product.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs">
                <div>
                  <p className="text-ink-600">Ordered Quantity</p>
                  <p className="mt-0.5 font-bold text-ink-900">
                    {modalItem.quantity} ({modalItem.product?.unit || 'unit'})
                  </p>
                </div>
                <div>
                  <p className="text-ink-600">Item Subtotal</p>
                  <p className="mt-0.5 font-bold text-brand-700">
                    ₹{modalItem.quantity * modalItem.unitPrice}
                  </p>
                </div>
                {modalItem.shop && (
                  <div className="col-span-2">
                    <p className="text-ink-600">Seller Shop</p>
                    <Link
                      to={`/shop/${modalItem.shop.slug}`}
                      onClick={() => setSelectedProduct(null)}
                      className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-brand-600 hover:text-brand-700"
                    >
                      <Store className="h-3.5 w-3.5" />
                      {modalItem.shop.name}
                    </Link>
                  </div>
                )}
                {modalItem.expectedDeliveryDate &&
                  modalItem.status !== 'CANCELLED' &&
                  modalItem.status !== 'DELIVERED' && (
                    <div className="col-span-2">
                      <p className="text-ink-600">Expected Delivery</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-emerald-700">
                        <CalendarCheck className="h-3.5 w-3.5" />
                        {formatDeliveryDate(modalItem.expectedDeliveryDate)}
                      </p>
                    </div>
                  )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {modalItem.shop?.phone && (
                  <a
                    href={`tel:${modalItem.shop.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-ink-900 hover:border-brand-500"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-600" />
                    Call Seller
                  </a>
                )}
                {modalWaNumber && (
                  <a
                    href={`https://wa.me/${modalWaNumber}?text=${encodeURIComponent(
                      `Hello ${modalItem.shop?.name || 'Seller'}, I have a question about ${modalItem.product?.name || 'my product'} in order ${selectedProduct.orderNumber}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-ink-900 hover:border-brand-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-gold-600" />
                    WhatsApp
                  </a>
                )}
                {modalItem.shop && (
                  <Link
                    to={`/shop/${modalItem.shop.slug}`}
                    onClick={() => setSelectedProduct(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    <Store className="h-3.5 w-3.5" />
                    Visit Shop
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewingProofUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-ink-900">Your UPI Payment Proof</h3>
              <button
                type="button"
                onClick={() => setViewingProofUrl(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <img
                src={viewingProofUrl}
                alt="Uploaded payment proof"
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}