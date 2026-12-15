import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  BadgeCheck,
  ExternalLink,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { api, Product, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ShopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { addToCart, getItemQuantity } = useCart();

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDevanagari = i18n.language?.startsWith('hi') || i18n.language?.startsWith('mr');

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const loadShop = async () => {
      setLoading(true);
      setError('');
      try {
        const coordsQuery =
          user?.latitude != null && user?.longitude != null
            ? `?lat=${user.latitude}&lng=${user.longitude}`
            : '';
        const res = await api.get<{ shop: Shop }>(`/shops/${encodeURIComponent(slug)}${coordsQuery}`);
        if (active) setShop(res.data.shop);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Shop not found.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadShop();
    return () => {
      active = false;
    };
  }, [slug, user?.latitude, user?.longitude]);

  const handleAddProduct = (product: Product) => {
    if (!shop) return;
    addToCart(
      {
        ...product,
        shop: {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,
          city: shop.city,
          phone: shop.phone,
          whatsapp: shop.whatsapp,
          latitude: shop.latitude,
          longitude: shop.longitude,
          supportsPickup: shop.supportsPickup,
          supportsDelivery: shop.supportsDelivery,
          isVerified: shop.isVerified,
        },
      },
      1
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-52 animate-pulse rounded-3xl bg-slate-200" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-ink-900">{error || 'Shop not found.'}</p>
        <Link
          to="/explore"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
  const cleanWa = (shop.whatsapp || shop.phone).replace(/[^0-9]/g, '');
  const waNumber = cleanWa.length === 10 ? `91${cleanWa}` : cleanWa;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Namaste! I found ${shop.name} on MITTI MART and want to enquire about your products.`
  )}`;
  const products = shop.products || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      {/* Shop Header Banner */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm">
        <div className="bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/15 ring-1 ring-white/25">
                {shop.imageUrl ? (
                  <img src={shop.imageUrl} alt={shop.name} className="h-full w-full object-cover" />
                ) : (
                  <Store className="h-8 w-8 text-gold-100" />
                )}
              </div>
              <div>
                <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold sm:text-3xl">
                  {shop.name}
                  {shop.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/20 px-2.5 py-0.5 text-xs font-semibold text-gold-100 ring-1 ring-gold-500/40">
                      <BadgeCheck className="h-3.5 w-3.5 text-gold-500" />
                      {t('common.verified')}
                    </span>
                  )}
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-brand-100 sm:text-sm">
                  <MapPin className="h-4 w-4 text-gold-500" />
                  <span>
                    {shop.address}, {shop.city}
                    {shop.pincode ? ` - ${shop.pincode}` : ''}
                  </span>
                  {shop.distanceKm != null && (
                    <span className="font-bold text-gold-100">
                      • {shop.distanceKm} {t('common.kmAway')}
                    </span>
                  )}
                </p>
                {shop.owner?.name && (
                  <p className="mt-1 text-xs text-brand-100/90">Artisan / Owner: {shop.owner.name}</p>
                )}
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${shop.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-ink-900 shadow-sm hover:bg-brand-50"
              >
                <Phone className="h-4 w-4 text-brand-600" />
                Call Seller
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold text-ink-900 shadow-sm hover:bg-gold-600 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/25"
              >
                <ExternalLink className="h-4 w-4" />
                Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Description & Fulfillment Info */}
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm text-ink-600">
            {shop.description || 'Authentic local craftsmanship directly from our workshop.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {shop.supportsDelivery && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                <Truck className="h-3.5 w-3.5" />
                {t('common.delivery')} (up to {shop.deliveryRadiusKm} km)
              </span>
            )}
            {shop.supportsPickup && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-gold-50 px-3 py-1.5 text-xs font-semibold text-gold-600">
                <Package className="h-3.5 w-3.5" />
                Store {t('common.pickup')}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Shop Products Grid */}
      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-ink-900">
          Products from {shop.name}{' '}
          <span className="text-base font-semibold text-brand-600">({products.length})</span>
        </h2>

        {products.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center text-sm text-ink-600">
            This shop hasn&apos;t listed any available products yet.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const qtyInCart = getItemQuantity(product.id);
              const outOfStock = product.stock <= 0;

              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:border-brand-500 hover:shadow-md"
                >
                  <div className="relative h-44 bg-slate-100">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-gold-50 text-4xl">
                        {product.category?.icon || '🏺'}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase text-brand-600">
                        {isDevanagari
                          ? product.category?.nameHi || product.category?.nameEn
                          : product.category?.nameEn}
                      </span>
                      <h3 className="mt-1 line-clamp-1 text-sm font-bold text-ink-900">{product.name}</h3>
                      {product.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-ink-600">{product.description}</p>
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-ink-900">₹{product.price}</span>
                          {product.mrp && product.mrp > product.price && (
                            <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
                          )}
                        </div>
                        <span className="text-[11px] text-ink-600">
                          {product.unit} • {outOfStock ? 'Sold out' : `${product.stock} left`}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleAddProduct(product)}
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
  );
}