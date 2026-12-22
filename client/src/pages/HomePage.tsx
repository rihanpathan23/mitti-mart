import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { api, Category, Product, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface BusinessTabItem {
  id: string;
  label: string;
  icon: string;
  slug: string;
  keywords: string[];
}

const DEFAULT_BUSINESS_TABS: BusinessTabItem[] = [
  { id: 'all', label: 'All Businesses', icon: '🛍️', slug: '', keywords: [] },
  {
    id: 'handloom',
    label: 'Handloom',
    icon: '🧵',
    slug: 'handloom-textiles',
    keywords: ['handloom', 'loom', 'fabric', 'weave', 'saree', 'khadi', 'cloth'],
  },
  {
    id: 'matka',
    label: 'Matka & Pottery',
    icon: '🏺',
    slug: 'terracotta-pottery',
    keywords: ['matka', 'pottery', 'clay', 'pot', 'terracotta', 'diya', 'mitti'],
  },
  {
    id: 'jhadu',
    label: 'Jhadu & Brooms',
    icon: '🧹',
    slug: 'brooms-household',
    keywords: ['jhadu', 'broom', 'phool', 'coconut', 'brush', 'cleaning'],
  },
  {
    id: 'organic',
    label: 'Organic Food',
    icon: '🌾',
    slug: 'organic-farm-produce',
    keywords: ['organic', 'grain', 'wheat', 'jaggery', 'gud', 'dal', 'rice', 'farm'],
  },
  {
    id: 'bamboo',
    label: 'Bamboo Craft',
    icon: '🎋',
    slug: 'bamboo-cane-craft',
    keywords: ['bamboo', 'cane', 'tokri', 'basket', 'sup', 'winnow'],
  },
  {
    id: 'spices',
    label: 'Spices & Masala',
    icon: '🌶️',
    slug: 'spices-masala',
    keywords: ['spice', 'masala', 'haldi', 'mirchi', 'turmeric', 'chilli'],
  },
  {
    id: 'wooden',
    label: 'Wooden Toys',
    icon: '🧸',
    slug: 'wooden-crafts-toys',
    keywords: ['wood', 'wooden', 'toy', 'carving'],
  },
  {
    id: 'pickles',
    label: 'Pickles & Papad',
    icon: '🫙',
    slug: 'pickles-papad',
    keywords: ['pickle', 'achar', 'papad', 'kurdai', 'home'],
  },
  {
    id: 'dairy',
    label: 'Desi Ghee & Dairy',
    icon: '🧈',
    slug: 'dairy-ghee',
    keywords: ['ghee', 'dairy', 'milk', 'paneer'],
  },
  {
    id: 'footwear',
    label: 'Leather & Kolhapuri',
    icon: '👞',
    slug: 'leather-footwear',
    keywords: ['kolhapuri', 'chappal', 'leather', 'footwear'],
  },
  {
    id: 'brass',
    label: 'Brass & Copperware',
    icon: '🪔',
    slug: 'brass-copperware',
    keywords: ['brass', 'copper', 'tamba', 'pital', 'lamp', 'pooja'],
  },
];

interface SellerCardData {
  id: string;
  name: string;
  slug: string;
  city: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  description?: string | null;
  isVerified: boolean;
  supportsDelivery: boolean;
  supportsPickup: boolean;
  imageUrl?: string | null;
  itemCount: number;
}

function isOwnShop(
  shop: Shop,
  userId?: string,
  userShopId?: string
): boolean {
  if (!userId && !userShopId) return false;
  const s = shop as Shop & { ownerId?: string; owner?: { id?: string } };
  if (userShopId && s.id === userShopId) return true;
  if (userId && (s.ownerId === userId || s.owner?.id === userId)) return true;
  return false;
}

function isOwnProduct(
  product: Product,
  userId?: string,
  userShopId?: string
): boolean {
  if (!userId && !userShopId) return false;
  const pShop = product.shop as (Product['shop'] & { ownerId?: string }) | undefined;
  if (userShopId && product.shopId === userShopId) return true;
  if (userId && pShop?.ownerId === userId) return true;
  return false;
}

export default function HomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { addToCart, getItemQuantity } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('all');
  const [allShops, setAllShops] = useState<Shop[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const [catRes, shopRes, prodRes] = await Promise.all([
          api.get<{ categories: Category[] }>('/shops/categories'),
          api.get<{ shops: Shop[] }>('/shops'),
          api.get<{ products: Product[] }>('/products?sort=newest'),
        ]);
        if (!active) return;

        setDbCategories(catRes.data.categories || []);
        setAllShops(shopRes.data.shops || []);
        setAllProducts(prodRes.data.products || []);
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const businessTabs: BusinessTabItem[] = useMemo(() => {
    const merged = [...DEFAULT_BUSINESS_TABS];
    for (const cat of dbCategories) {
      const exists = merged.some(
        (tItem) =>
          tItem.slug === cat.slug || tItem.label.toLowerCase() === cat.nameEn.toLowerCase()
      );
      if (!exists) {
        merged.push({
          id: `db-${cat.id}`,
          label: cat.nameEn,
          icon: cat.icon || '🏷️',
          slug: cat.slug,
          keywords: [cat.nameEn.toLowerCase(), cat.slug.toLowerCase()],
        });
      }
    }
    return merged;
  }, [dbCategories]);

  const activeTab =
    businessTabs.find((tab) => tab.id === activeTabId) || businessTabs[0];

  const { sellers, products } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const currentUserId = user?.id;
    const currentUserShopId = user?.shop?.id;

    const visibleShops = allShops.filter(
      (s) => !isOwnShop(s, currentUserId, currentUserShopId)
    );
    const visibleProducts = allProducts.filter(
      (p) => !isOwnProduct(p, currentUserId, currentUserShopId)
    );

    if (activeTab.id === 'all') {
      const filteredShops = visibleShops.filter((s) => {
        if (!q) return true;
        return `${s.name} ${s.city} ${s.address} ${s.description || ''}`
          .toLowerCase()
          .includes(q);
      });

      const filteredProds = visibleProducts.filter((p) => {
        if (!q) return true;
        return `${p.name} ${p.description || ''} ${p.shop?.name || ''} ${p.category?.nameEn || ''}`
          .toLowerCase()
          .includes(q);
      });

      const mappedSellers: SellerCardData[] = filteredShops.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        city: s.city,
        address: s.address,
        phone: s.phone,
        whatsapp: s.whatsapp,
        description: s.description,
        isVerified: s.isVerified,
        supportsDelivery: s.supportsDelivery,
        supportsPickup: s.supportsPickup,
        imageUrl: s.imageUrl,
        itemCount: s._count?.products ?? 0,
      }));

      return { sellers: mappedSellers, products: filteredProds.slice(0, 8) };
    }

    const matchingProducts = visibleProducts.filter((p) => {
      const catSlug = (p.category?.slug || '').toLowerCase();
      const catName = `${p.category?.nameEn || ''} ${p.category?.nameHi || ''}`.toLowerCase();
      const text = `${p.name} ${p.description || ''} ${catName} ${catSlug}`.toLowerCase();

      const matchesTab =
        (activeTab.slug && catSlug === activeTab.slug) ||
        activeTab.keywords.some((kw) => text.includes(kw));

      if (!matchesTab) return false;
      if (!q) return true;
      return `${p.name} ${p.description || ''} ${p.shop?.name || ''}`
        .toLowerCase()
        .includes(q);
    });

    const matchingShops = visibleShops.filter((s) => {
      const shopText = `${s.name} ${s.description || ''} ${s.address}`.toLowerCase();
      const hasProduct = matchingProducts.some((p) => p.shopId === s.id);
      const matchesTab =
        hasProduct || activeTab.keywords.some((kw) => shopText.includes(kw));

      if (!matchesTab) return false;
      if (!q) return true;
      return `${s.name} ${s.city} ${s.address} ${s.description || ''}`
        .toLowerCase()
        .includes(q);
    });

    const sellerMap = new Map<string, SellerCardData>();
    for (const s of matchingShops) {
      const countInCat = matchingProducts.filter((p) => p.shopId === s.id).length;
      sellerMap.set(s.id, {
        id: s.id,
        name: s.name,
        slug: s.slug,
        city: s.city,
        address: s.address,
        phone: s.phone,
        whatsapp: s.whatsapp,
        description: s.description,
        isVerified: s.isVerified,
        supportsDelivery: s.supportsDelivery,
        supportsPickup: s.supportsPickup,
        imageUrl: s.imageUrl,
        itemCount: countInCat > 0 ? countInCat : s._count?.products ?? 0,
      });
    }

    return {
      sellers: Array.from(sellerMap.values()),
      products: matchingProducts.slice(0, 8),
    };
  }, [activeTab, allProducts, allShops, searchQuery, user]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      navigate(`/explore?search=${encodeURIComponent(q)}`);
    }
  };

  return (
    <div className="overflow-x-hidden pb-14">
      <div className="border-b border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-white transition hover:bg-brand-700"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-5 overflow-x-auto pt-3">
            {businessTabs.map((tab) => {
              const isSelected = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`group flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-2.5 transition ${
                    isSelected
                      ? 'border-brand-600 text-brand-700'
                      : 'border-transparent text-ink-600 hover:text-ink-900'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl transition ${
                      isSelected ? 'bg-brand-50' : 'bg-slate-100 group-hover:bg-brand-50/60'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span className="whitespace-nowrap text-xs font-bold">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-7 sm:px-6 lg:px-8">
        <section>
          <div className="flex items-center justify-between gap-2">
            <h1 className="min-w-0 text-xl font-extrabold text-ink-900 sm:text-2xl">
              {activeTab.icon} {activeTab.label}{' '}
              <span className="text-sm font-bold text-brand-600">({sellers.length})</span>
            </h1>

            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 sm:text-sm"
            >
              {t('nav.explore')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : sellers.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-center">
              <p className="text-sm font-bold text-ink-900">
                No {activeTab.label} sellers listed yet.
              </p>
              <Link
                to="/register"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2 text-xs font-extrabold text-ink-900 hover:bg-gold-600 hover:text-white"
              >
                <Store className="h-3.5 w-3.5" />
                Become a Seller
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sellers.map((seller) => {
                const cleanWa = (seller.whatsapp || seller.phone).replace(/[^0-9]/g, '');
                const waNumber = cleanWa.length === 10 ? `91${cleanWa}` : cleanWa;

                return (
                  <div
                    key={seller.id}
                    className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm transition hover:border-brand-500 hover:shadow-md sm:p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-brand-700">
                          {seller.imageUrl ? (
                            <img
                              src={seller.imageUrl}
                              alt={seller.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Store className="h-6 w-6" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="flex items-center gap-1 text-base font-extrabold text-ink-900">
                            <span className="truncate">{seller.name}</span>
                            {seller.isVerified && (
                              <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" />
                            )}
                          </h2>
                          <p className="mt-0.5 flex items-start gap-1 text-xs text-ink-600">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                            <span className="break-words line-clamp-2">
                              {seller.address}, {seller.city}
                            </span>
                          </p>
                        </div>
                      </div>

                      {seller.description && (
                        <p className="mt-3 break-words line-clamp-2 text-xs text-ink-600">
                          {seller.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-ink-900">
                          {seller.itemCount} {seller.itemCount === 1 ? 'Item' : 'Items'}
                        </span>
                        <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                          Ph: {seller.phone}
                        </span>
                        {seller.supportsDelivery && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                            <Truck className="h-3 w-3" />
                            {t('common.delivery')}
                          </span>
                        )}
                        {seller.supportsPickup && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-gold-50 px-2 py-0.5 text-[11px] font-semibold text-gold-600">
                            <Package className="h-3 w-3" />
                            {t('common.pickup')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${seller.phone}`}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-700 sm:flex-initial"
                        >
                          <Phone className="h-3.5 w-3.5 text-brand-600" />
                          Call
                        </a>
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                              `Hello ${seller.name}, I saw your shop on MITTI MART and I need more information about your products.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-700 sm:flex-initial"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-gold-600" />
                            WhatsApp
                          </a>
                        )}
                      </div>
                      <Link
                        to={`/shop/${seller.slug}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700 sm:ml-auto sm:w-auto"
                      >
                        {t('common.viewShop')} →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {products.length > 0 && (
          <section>
            <h2 className="text-lg font-extrabold text-ink-900 sm:text-xl">
              {activeTab.label} Products
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const qtyInCart = getItemQuantity(product.id);
                const outOfStock = product.stock <= 0;

                return (
                  <div
                    key={product.id}
                    className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm transition hover:border-brand-500 hover:shadow-md"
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
                          {activeTab.icon || '🛍️'}
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold uppercase text-brand-600">
                            {product.category?.nameEn || activeTab.label}
                          </span>
                          {product.avgRating ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-gold-600">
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
          </section>
        )}
      </div>
    </div>
  );
}