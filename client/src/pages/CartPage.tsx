import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { api, FulfillmentType, Order, PaymentMethod } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { user, isAuthenticated } = useAuth();
  const { groupedByShop, totalAmount, totalItems, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('DELIVERY');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiId, setUpiId] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [showOrderConfirmModal, setShowOrderConfirmModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerPhone((prev) => prev || user.phone || '');
      setShippingAddress((prev) => prev || user.address || '');
    }
  }, [user]);

  const handleOpenConfirmModal = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    if (groupedByShop.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!customerPhone.trim()) {
      setError('Please enter a contact phone number.');
      return;
    }

    if (fulfillmentType === 'DELIVERY' && !shippingAddress.trim()) {
      setError('Please enter a delivery address.');
      return;
    }

    setShowOrderConfirmModal(true);
  };

  const handleConfirmPlaceOrder = async () => {
    setShowOrderConfirmModal(false);
    setPlacingOrder(true);
    setError('');

    try {
      const payloadItems = groupedByShop.flatMap((group) =>
        group.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        }))
      );

      const combinedNotes = [
        paymentMethod === 'ONLINE' && upiId.trim() ? `UPI: ${upiId.trim()}` : '',
        notes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      const res = await api.post<{ order: Order }>('/orders', {
        items: payloadItems,
        fulfillmentType,
        paymentMethod,
        customerPhone: customerPhone.trim(),
        shippingAddress: fulfillmentType === 'DELIVERY' ? shippingAddress.trim() : undefined,
        notes: combinedNotes || undefined,
      });

      setPlacedOrder(res.data.order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-brand-200 bg-surface p-8 text-center shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-ink-900">Order Confirmed!</h1>
          <p className="mt-1 text-sm text-ink-600">
            Order Number: <span className="font-bold text-brand-700">{placedOrder.orderNumber}</span>
          </p>
          <p className="mt-2 text-lg font-extrabold text-ink-900">
            Total Amount: ₹{placedOrder.totalAmount}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              View My Orders
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-ink-900 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (groupedByShop.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Your Cart is Empty</h1>
          <p className="mt-1 text-sm text-ink-600">
            Browse local businesses to add handcrafted or neighborhood products.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Explore Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Shopping
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-ink-900 sm:text-3xl">
            Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Left 2 Columns: Shop-wise Cart Items */}
        <div className="space-y-5 lg:col-span-2">
          {groupedByShop.map((group) => (
            <section
              key={group.shopId}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-brand-50/50 px-5 py-3.5">
                <Link
                  to={`/shop/${group.shopSlug}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-ink-900 hover:text-brand-700"
                >
                  <Store className="h-4 w-4 text-brand-600" />
                  {group.shopName}
                </Link>
                <span className="text-xs font-bold text-brand-700">
                  Shop Subtotal: ₹{group.subtotal}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-2xl">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          '🛍️'
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-ink-900">{item.name}</h3>
                        <p className="text-xs text-ink-600">
                          ₹{item.price} / {item.unit} • {item.stock} in stock
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-2 text-ink-900 hover:text-brand-600"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-bold text-ink-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-2 text-ink-900 hover:text-brand-600 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="min-w-16 text-right text-sm font-extrabold text-ink-900">
                        ₹{item.price * item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Right Column: Payment & Checkout Panel */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-ink-900">Payment &amp; Checkout</h2>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleOpenConfirmModal} className="mt-4 space-y-4">
            {/* Fulfillment Mode */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Fulfillment Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFulfillmentType('DELIVERY')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                    fulfillmentType === 'DELIVERY'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-ink-600'
                  }`}
                >
                  <Truck className="h-3.5 w-3.5" />
                  Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType('PICKUP')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                    fulfillmentType === 'PICKUP'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-ink-600'
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  Store Pickup
                </button>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Payment Option
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                    paymentMethod === 'COD'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-ink-600'
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Cash on Order
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('ONLINE')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                    paymentMethod === 'ONLINE'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-ink-600'
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  UPI / Online
                </button>
              </div>

              {paymentMethod === 'ONLINE' && (
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="Enter UPI ID (optional, e.g. name@upi)"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {fulfillmentType === 'DELIVERY' && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                  Delivery Address
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House / Street / Landmark / City / Pincode"
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any instructions for seller..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Payment Mode</span>
                <span className="font-bold text-ink-900">
                  {paymentMethod === 'COD' ? 'Cash on Order' : 'UPI / Online'}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-ink-900">
                <span>Total Payable</span>
                <span className="text-brand-700">₹{totalAmount}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full rounded-xl bg-gold-500 py-3 text-sm font-extrabold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white disabled:opacity-60"
            >
              {placingOrder
                ? 'Placing Order...'
                : isAuthenticated
                  ? `Place Order • ₹${totalAmount}`
                  : 'Login to Place Order'}
            </button>
          </form>
        </aside>
      </div>

      {/* Order Confirmation Pop-Up Modal */}
      {showOrderConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-ink-900">Confirm Your Order?</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOrderConfirmModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-xs text-ink-900">
              <p>
                <span className="font-bold">Total Items:</span> {totalItems} across{' '}
                {groupedByShop.length} {groupedByShop.length === 1 ? 'shop' : 'shops'}
              </p>
              <p>
                <span className="font-bold">Fulfillment:</span> {fulfillmentType}
              </p>
              <p>
                <span className="font-bold">Payment Option:</span>{' '}
                {paymentMethod === 'COD' ? 'Cash on Order' : 'UPI / Online'}
              </p>
              <p className="pt-1 text-sm font-extrabold text-brand-700">
                Total Amount: ₹{totalAmount}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowOrderConfirmModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-ink-900 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmPlaceOrder()}
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}