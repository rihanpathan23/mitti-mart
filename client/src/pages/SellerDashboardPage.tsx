import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Edit3,
  ImagePlus,
  Navigation,
  Package,
  Plus,
  Save,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { api, Category, OrderItem, OrderItemStatus, Product, Shop } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type SellerTab = 'orders' | 'products' | 'shop';

const ORDER_STATUSES: OrderItemStatus[] = [
  'PENDING',
  'CONFIRMED',
  'READY',
  'DELIVERED',
  'CANCELLED',
];

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read image file.'));
    };
    reader.onerror = () => reject(new Error('Image read error.'));
    reader.readAsDataURL(file);
  });
}

export default function SellerDashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isAllowed = user?.role === 'SUPPLIER' || user?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<SellerTab>('products');
  const [shop, setShop] = useState<Shop | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Shop form state
  const [shopName, setShopName] = useState('');
  const [shopDesc, setShopDesc] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopWhatsapp, setShopWhatsapp] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopCity, setShopCity] = useState('');
  const [shopPincode, setShopPincode] = useState('');
  const [shopLat, setShopLat] = useState('19.8808');
  const [shopLng, setShopLng] = useState('74.4789');
  const [supportsPickup, setSupportsPickup] = useState(true);
  const [supportsDelivery, setSupportsDelivery] = useState(true);
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState('25');
  const [savingShop, setSavingShop] = useState(false);

  // Product form state (dropdown + manual new category + multi-image upload)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('__CUSTOM__');
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodMrp, setProdMrp] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodUnit, setProdUnit] = useState('piece');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, shopRes, prodRes, ordRes] = await Promise.all([
        api.get<{ categories: Category[] }>('/shops/categories'),
        api.get<{ shop: Shop | null }>('/shops/my-shop'),
        api.get<{ products: Product[] }>('/products/my-products'),
        api.get<{ orderItems: OrderItem[] }>('/orders/seller-orders'),
      ]);

      const cats = catRes.data.categories || [];
      setCategories(cats);
      if (cats.length > 0) {
        setProdCategoryId((prev) => (prev === '__CUSTOM__' ? cats[0].id : prev));
      }

      const myShop = shopRes.data.shop;
      setShop(myShop);
      if (myShop) {
        setShopName(myShop.name);
        setShopDesc(myShop.description || '');
        setShopPhone(myShop.phone);
        setShopWhatsapp(myShop.whatsapp || '');
        setShopAddress(myShop.address);
        setShopCity(myShop.city);
        setShopPincode(myShop.pincode || '');
        setShopLat(String(myShop.latitude));
        setShopLng(String(myShop.longitude));
        setSupportsPickup(myShop.supportsPickup);
        setSupportsDelivery(myShop.supportsDelivery);
        setDeliveryRadiusKm(String(myShop.deliveryRadiusKm));
      }

      setProducts(prodRes.data.products || []);
      setOrderItems(ordRes.data.orderItems || []);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load seller dashboard.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isAllowed) {
      void loadDashboard();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAllowed, loadDashboard]);

  const handleCaptureShopGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setShopLat(pos.coords.latitude.toFixed(6));
      setShopLng(pos.coords.longitude.toFixed(6));
    });
  };

  const handleSaveShop = async (e: FormEvent) => {
    e.preventDefault();
    setSavingShop(true);
    setNotice(null);
    try {
      const res = await api.post<{ shop: Shop }>('/shops/my-shop', {
        name: shopName.trim(),
        description: shopDesc.trim(),
        phone: shopPhone.trim(),
        whatsapp: shopWhatsapp.trim() || shopPhone.trim(),
        address: shopAddress.trim(),
        city: shopCity.trim(),
        pincode: shopPincode.trim(),
        latitude: Number(shopLat) || 19.8808,
        longitude: Number(shopLng) || 74.4789,
        supportsPickup,
        supportsDelivery,
        deliveryRadiusKm: Number(deliveryRadiusKm) || 25,
      });
      setShop(res.data.shop);
      setNotice({ type: 'success', text: 'Shop profile saved successfully!' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save shop.',
      });
    } finally {
      setSavingShop(false);
    }
  };

  const handleAddImagesChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.size <= 2 * 1024 * 1024);
    if (validFiles.length !== files.length) {
      setNotice({ type: 'error', text: 'Each image must be under 2 MB.' });
    }

    try {
      const encoded = await Promise.all(validFiles.map((file) => readFileAsDataUrl(file)));
      setProdImages((prev) => [...prev, ...encoded].slice(0, 5));
    } catch {
      setNotice({ type: 'error', text: 'Failed to process selected images.' });
    }
    e.target.value = '';
  };

  const removeImageAt = (index: number) => {
    setProdImages((prev) => prev.filter((_, i) => i !== index));
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setCustomCategoryName('');
    setProdDesc('');
    setProdPrice('');
    setProdMrp('');
    setProdStock('10');
    setProdUnit('piece');
    setProdImages([]);
    if (categories.length > 0) {
      setProdCategoryId(categories[0].id);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdCategoryId(product.categoryId);
    setCustomCategoryName('');
    setProdDesc(product.description || '');
    setProdPrice(String(product.price));
    setProdMrp(product.mrp ? String(product.mrp) : '');
    setProdStock(String(product.stock));
    setProdUnit(product.unit);
    setProdImages(product.imageUrl ? [product.imageUrl] : []);
    setActiveTab('products');
  };

  const resolveCategoryId = async (): Promise<string> => {
    const typedCustom = customCategoryName.trim();
    if (typedCustom) {
      const existing = categories.find(
        (c) => c.nameEn.toLowerCase() === typedCustom.toLowerCase()
      );
      if (existing) return existing.id;

      const created = await api.post<{ category: Category }>('/shops/categories', {
        nameEn: typedCustom,
        nameHi: typedCustom,
        slug: toSlug(typedCustom) || `cat-${Date.now()}`,
        icon: '🏷️',
      });
      return created.data.category.id;
    }

    if (prodCategoryId && prodCategoryId !== '__CUSTOM__') {
      return prodCategoryId;
    }

    throw new Error('Please select a category or type a new category name.');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!shop) {
      setNotice({ type: 'error', text: 'Please save your Shop Profile first.' });
      setActiveTab('shop');
      return;
    }

    setSavingProduct(true);
    setNotice(null);
    try {
      const resolvedCatId = await resolveCategoryId();

      const payload = {
        categoryId: resolvedCatId,
        name: prodName.trim(),
        description: prodDesc.trim(),
        price: Number(prodPrice),
        mrp: prodMrp ? Number(prodMrp) : undefined,
        stock: Number(prodStock) || 0,
        unit: prodUnit.trim() || 'piece',
        imageUrl: prodImages[0] || undefined,
      };

      if (editingProductId) {
        await api.patch(`/products/${editingProductId}`, payload);
        setNotice({ type: 'success', text: 'Product updated!' });
      } else {
        await api.post('/products', payload);
        setNotice({ type: 'success', text: 'New product added!' });
      }

      resetProductForm();
      await loadDashboard();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save product.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setNotice({ type: 'success', text: 'Product deleted.' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete product.',
      });
    }
  };

  const handleOrderStatusChange = async (itemId: string, nextStatus: OrderItemStatus) => {
    try {
      await api.patch(`/orders/items/${itemId}/status`, { status: nextStatus });
      setOrderItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, status: nextStatus } : item))
      );
      setNotice({ type: 'success', text: `Order status updated to ${nextStatus}.` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update order status.',
      });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!isAuthenticated || !isAllowed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <Store className="mx-auto h-12 w-12 text-gold-600" />
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Seller Hub Access</h1>
          <p className="mt-1 text-sm text-ink-600">
            Sign in with a Seller / Artisan account to add products and manage orders.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/login"
              state={{ from: '/seller' }}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-ink-900 hover:bg-gold-600 hover:text-white"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Seller Header */}
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-100">
            <Store className="h-3.5 w-3.5 text-gold-500" />
            Seller Hub
          </span>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            {shop ? shop.name : 'Set Up Your Shop'}
            {shop?.isVerified && <BadgeCheck className="h-6 w-6 text-gold-500" />}
          </h1>
          <p className="mt-1 text-xs text-brand-100">
            {shop
              ? `${shop.city} • ${products.length} products • ${orderItems.length} orders`
              : 'Save your Shop Profile first to start listing products.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeTab === 'products'
                ? 'bg-gold-500 text-ink-900'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Package className="h-4 w-4" />
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeTab === 'orders'
                ? 'bg-gold-500 text-ink-900'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            Orders ({orderItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeTab === 'shop'
                ? 'bg-gold-500 text-ink-900'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Store className="h-4 w-4" />
            Shop Profile
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`mt-5 rounded-xl px-4 py-3 text-sm font-semibold ${
            notice.type === 'success' ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-600'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* TAB 1: SHOP PROFILE */}
      {activeTab === 'shop' && (
        <form
          onSubmit={handleSaveShop}
          className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
        >
          <h2 className="text-lg font-extrabold text-ink-900">Shop Details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                Shop Name
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Your Business / Shop Name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                City / Town
              </label>
              <input
                type="text"
                required
                value={shopCity}
                onChange={(e) => setShopCity(e.target.value)}
                placeholder="City"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                Contact Phone
              </label>
              <input
                type="tel"
                required
                value={shopPhone}
                onChange={(e) => setShopPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={shopWhatsapp}
                onChange={(e) => setShopWhatsapp(e.target.value)}
                placeholder="Same as phone if blank"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
              Address
            </label>
            <input
              type="text"
              required
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="Street, Area, Landmark"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
              About Your Business
            </label>
            <textarea
              rows={2}
              value={shopDesc}
              onChange={(e) => setShopDesc(e.target.value)}
              placeholder="What products do you make or sell?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                Latitude
              </label>
              <input
                type="text"
                value={shopLat}
                onChange={(e) => setShopLat(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                Longitude
              </label>
              <input
                type="text"
                value={shopLng}
                onChange={(e) => setShopLng(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleCaptureShopGps}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-600 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100"
              >
                <Navigation className="h-3.5 w-3.5" />
                Use Current GPS
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-ink-900">
              <input
                type="checkbox"
                checked={supportsDelivery}
                onChange={(e) => setSupportsDelivery(e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              Delivery Available
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-ink-900">
              <input
                type="checkbox"
                checked={supportsPickup}
                onChange={(e) => setSupportsPickup(e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              Store Pickup Available
            </label>
          </div>

          <button
            type="submit"
            disabled={savingShop}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingShop ? 'Saving...' : 'Save Shop Profile'}
          </button>
        </form>
      )}

      {/* TAB 2: ADD / EDIT PRODUCT */}
      {activeTab === 'products' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-4 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-ink-900">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Enter product name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              {/* Dropdown List + Manual New Category */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Product Category
                </label>
                <select
                  value={prodCategoryId}
                  onChange={(e) => setProdCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon ? `${cat.icon} ` : ''}
                      {cat.nameEn}
                    </option>
                  ))}
                  <option value="__CUSTOM__">+ Type New Category Manually</option>
                </select>
                <input
                  type="text"
                  value={customCategoryName}
                  onChange={(e) => setCustomCategoryName(e.target.value)}
                  placeholder="Or type new category manually..."
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  placeholder="250"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  MRP (Optional)
                </label>
                <input
                  type="number"
                  min="1"
                  value={prodMrp}
                  onChange={(e) => setProdMrp(e.target.value)}
                  placeholder="320"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Stock Qty
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Unit
                </label>
                <input
                  type="text"
                  required
                  value={prodUnit}
                  onChange={(e) => setProdUnit(e.target.value)}
                  placeholder="piece / kg / set"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Add Images Option + Short Description */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Add Images
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-500 bg-brand-50/50 px-4 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50">
                  <ImagePlus className="h-4 w-4" />
                  <span>Choose Product Images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => void handleAddImagesChange(e)}
                    className="hidden"
                  />
                </label>

                {prodImages.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {prodImages.map((imgSrc, idx) => (
                      <div
                        key={idx}
                        className="relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={imgSrc}
                          alt={`Preview ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImageAt(idx)}
                          aria-label="Remove image"
                          className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-600">
                  Short Description
                </label>
                <input
                  type="text"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Material, size, or product details..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProduct}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {savingProduct ? 'Saving...' : editingProductId ? 'Update Product' : '+ Add Product'}
            </button>
          </form>

          {/* Listed Products */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-brand-600">{product.category?.nameEn}</span>
                    <span className="font-semibold text-ink-600">Stock: {product.stock}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-ink-900">{product.name}</h3>
                  <p className="mt-1 text-sm font-extrabold text-ink-900">
                    ₹{product.price}{' '}
                    <span className="text-xs font-normal text-ink-600">/ {product.unit}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEditProduct(product)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-900 hover:border-brand-500"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-brand-600" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteProduct(product.id)}
                    className="ml-auto inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INCOMING ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orderItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center text-sm text-ink-600">
              No customer orders received yet.
            </div>
          ) : (
            orderItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-brand-700">
                      {item.order?.orderNumber}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-ink-900">
                      {item.order?.fulfillmentType} • {item.order?.paymentMethod}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink-900">
                    {item.product?.name} × {item.quantity} = ₹{item.quantity * item.unitPrice}
                  </h3>
                  <p className="text-xs text-ink-600">
                    Customer: {item.order?.customer?.name} ({item.order?.customerPhone})
                    {item.order?.shippingAddress ? ` • ${item.order.shippingAddress}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-ink-600">Status:</label>
                  <select
                    value={item.status}
                    onChange={(e) =>
                      void handleOrderStatusChange(item.id, e.target.value as OrderItemStatus)
                    }
                    className="rounded-xl border border-slate-200 bg-surface px-3 py-2 text-xs font-bold text-ink-900 focus:border-brand-500 focus:outline-none"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}