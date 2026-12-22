import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  ImagePlus,
  MapPin,
  Package,
  Phone,
  Plus,
  QrCode,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { api, Category } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type SellerTab = 'products' | 'orders' | 'profile';

interface SellerShop {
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
  upiQrUrl?: string | null;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  deliveryRadiusKm: number;
  isVerified?: boolean;
  isActive?: boolean;
  _count?: {
    products: number;
    orderItems: number;
  };
}

interface SellerProduct {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  price: number;
  mrp?: number | null;
  stock: number;
  unit: string;
  categoryId: string;
  category?: Category | null;
  imageUrl?: string | null;
  images?: string[];
  isAvailable: boolean;
}

interface SellerOrderItem {
  id: string;
  quantity: number;
  unitPrice?: number;
  price?: number;
  subtotal?: number;
  status?: string;
  expectedDeliveryDate?: string | null;
  product?: {
    id: string;
    name: string;
    imageUrl?: string | null;
    images?: string[];
  };
  order?: {
    id: string;
    orderNumber: string;
    status?: string;
    fulfillmentType?: string;
    paymentMethod?: string;
    paymentStatus?: string;
    paymentScreenshotUrl?: string | null;
    customerPhone?: string;
    shippingAddress?: string | null;
    deliveryAddress?: string | null;
    createdAt?: string;
    customer?: {
      name: string;
      phone?: string | null;
    };
  };
}

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_PRODUCT_IMAGES = 4;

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
  const normalized = icon.trim().toLowerCase();
  return ICON_EMOJI_MAP[normalized] || icon;
}

function getProductThumb(product: SellerProduct): string | null {
  if (Array.isArray(product.images) && product.images.length > 0 && product.images[0]) {
    return product.images[0];
  }
  return product.imageUrl || null;
}

function formatDialTelHref(rawPhone?: string | null): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits) return null;
  if (digits.length === 10) return `tel:+91${digits}`;
  return `tel:+${digits}`;
}

async function optimizeImageToDataUrl(file: File, maxDimension = 1280): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not a valid image file.`);
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(`"${file.name}" exceeds 10 MB. Please choose an image under 10 MB.`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error(`Failed to read image "${file.name}".`));
      element.src = objectUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image optimizer.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/webp', 0.82);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    }

    if (dataUrl.length > 600_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.74);
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function SellerDashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isSeller = user?.role === 'SUPPLIER' || user?.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<SellerTab>('profile');
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<SellerShop | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [orderItems, setOrderItems] = useState<SellerOrderItem[]>([]);

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
    showShopActions?: boolean;
  } | null>(null);

  const [shopName, setShopName] = useState('');
  const [shopCity, setShopCity] = useState('Kopargaon');
  const [shopPhone, setShopPhone] = useState('');
  const [shopWhatsapp, setShopWhatsapp] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopPincode, setShopPincode] = useState('');
  const [shopDescription, setShopDescription] = useState('');
  const [shopLat, setShopLat] = useState('19.8833');
  const [shopLng, setShopLng] = useState('74.4833');
  const [shopImageUrl, setShopImageUrl] = useState('');
  const [shopUpiQrUrl, setShopUpiQrUrl] = useState('');
  const [supportsPickup, setSupportsPickup] = useState(true);
  const [supportsDelivery, setSupportsDelivery] = useState(true);
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState('10');
  const [savingShop, setSavingShop] = useState(false);
  const [optimizingShopImg, setOptimizingShopImg] = useState(false);
  const [optimizingQrImg, setOptimizingQrImg] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [manualCategory, setManualCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodMrp, setProdMrp] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodUnit, setProdUnit] = useState('piece');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [optimizingProdImg, setOptimizingProdImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  const [deliveryDates, setDeliveryDates] = useState<Record<string, string>>({});
  const [savedOrderIds, setSavedOrderIds] = useState<Record<string, boolean>>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [viewingPaymentUrl, setViewingPaymentUrl] = useState<string | null>(null);

  const activeOrdersCount = orderItems.filter(
    (item) => item.status !== 'DELIVERED' && item.status !== 'CANCELLED'
  ).length;

  const hydrateShopForm = (s: SellerShop) => {
    setShopName(s.name || '');
    setShopCity(s.city || 'Kopargaon');
    setShopPhone(s.phone || '');
    setShopWhatsapp(s.whatsapp || '');
    setShopAddress(s.address || '');
    setShopPincode(s.pincode || '');
    setShopDescription(s.description || '');
    setShopLat(String(s.latitude ?? 19.8833));
    setShopLng(String(s.longitude ?? 74.4833));
    setShopImageUrl(s.imageUrl || '');
    setShopUpiQrUrl(s.upiQrUrl || '');
    setSupportsPickup(s.supportsPickup ?? true);
    setSupportsDelivery(s.supportsDelivery ?? true);
    setDeliveryRadiusKm(String(s.deliveryRadiusKm ?? 10));
  };

  const loadSellerDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [shopRes, catRes] = await Promise.all([
        api.get<{ shop: SellerShop | null }>('/shops/my-shop'),
        api.get<{ categories: Category[] }>('/shops/categories'),
      ]);

      const fetchedCategories = catRes.data.categories || [];
      setCategories(fetchedCategories);
      if (fetchedCategories.length > 0) {
        setProdCategoryId((prev) => prev || fetchedCategories[0].id);
      }

      const myShop = shopRes.data.shop || null;
      setShop(myShop);

      if (!myShop) {
        setActiveTab('profile');
        setProducts([]);
        setOrderItems([]);
        return;
      }

      hydrateShopForm(myShop);
      setActiveTab((prev) => (prev === 'profile' ? 'products' : prev));

      const [productsResult, ordersResult] = await Promise.allSettled([
        api.get<{ products: SellerProduct[] }>('/products/my-products'),
        api.get<{ orderItems?: SellerOrderItem[]; items?: SellerOrderItem[] }>('/orders/seller'),
      ]);

      if (productsResult.status === 'fulfilled') {
        setProducts(productsResult.value.data.products || []);
      } else {
        setProducts([]);
      }

      if (ordersResult.status === 'fulfilled') {
        const d = ordersResult.value.data;
        const list = d.orderItems || d.items || [];
        setOrderItems(list);
        const initialDates: Record<string, string> = {};
        const initialSaved: Record<string, boolean> = {};
        for (const item of list) {
          if (item.expectedDeliveryDate) {
            initialDates[item.id] = item.expectedDeliveryDate;
            initialSaved[item.id] = true;
          }
        }
        setDeliveryDates(initialDates);
        setSavedOrderIds(initialSaved);
      } else {
        setOrderItems([]);
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load Seller Hub.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isSeller) {
      void loadSellerDashboard();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isSeller, loadSellerDashboard]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setNotice({ type: 'error', text: 'Geolocation is not supported in this browser.' });
      return;
    }
    setLocatingGps(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setShopLat(pos.coords.latitude.toFixed(6));
        setShopLng(pos.coords.longitude.toFixed(6));
        setLocatingGps(false);
        setNotice({ type: 'success', text: 'Live GPS location captured!' });
      },
      () => {
        setLocatingGps(false);
        setNotice({
          type: 'error',
          text: 'Location permission denied. Allow Location in browser settings or keep default coordinates.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleShopImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOptimizingShopImg(true);
    setNotice(null);
    try {
      const optimized = await optimizeImageToDataUrl(file, 1280);
      setShopImageUrl(optimized);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process shop image.',
      });
    } finally {
      setOptimizingShopImg(false);
      e.target.value = '';
    }
  };

  const handleUpiQrChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOptimizingQrImg(true);
    setNotice(null);
    try {
      const optimized = await optimizeImageToDataUrl(file, 900);
      setShopUpiQrUrl(optimized);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process UPI QR image.',
      });
    } finally {
      setOptimizingQrImg(false);
      e.target.value = '';
    }
  };

  const handleSaveShop = async (e: FormEvent) => {
    e.preventDefault();
    setSavingShop(true);
    setNotice(null);

    const wasNewShop = !shop;

    try {
      const payload = {
        name: shopName.trim(),
        city: shopCity.trim() || 'India',
        phone: shopPhone.trim(),
        whatsapp: shopWhatsapp.trim() || undefined,
        address: shopAddress.trim(),
        pincode: shopPincode.trim() || undefined,
        description: shopDescription.trim() || undefined,
        latitude: Number(shopLat) || 19.8833,
        longitude: Number(shopLng) || 74.4833,
        imageUrl: shopImageUrl || null,
        upiQrUrl: shopUpiQrUrl || null,
        supportsPickup,
        supportsDelivery,
        deliveryRadiusKm: Math.max(1, Number(deliveryRadiusKm) || 10),
      };

      const res = await api.post<{ shop: SellerShop }>('/shops/my-shop', payload);
      const savedShop = res.data.shop;
      setShop(savedShop);
      hydrateShopForm(savedShop);

      setNotice({
        type: 'success',
        text: wasNewShop
          ? 'Shop profile submitted for Admin review! You can add your products now — they will go live once Admin approves your shop.'
          : 'Shop profile saved successfully!',
        showShopActions: Boolean(savedShop.isVerified),
      });

      setActiveTab('products');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save shop profile.',
      });
    } finally {
      setSavingShop(false);
    }
  };

  const handleProductImagesChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - prodImages.length;
    if (remainingSlots <= 0) {
      setNotice({
        type: 'error',
        text: `You can upload up to ${MAX_PRODUCT_IMAGES} photos per product.`,
      });
      e.target.value = '';
      return;
    }

    setOptimizingProdImg(true);
    setNotice(null);
    try {
      const selected = files.slice(0, remainingSlots);
      const optimizedList = await Promise.all(
        selected.map((file) => optimizeImageToDataUrl(file, 1280))
      );
      setProdImages((prev) => [...prev, ...optimizedList]);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process selected images.',
      });
    } finally {
      setOptimizingProdImg(false);
      e.target.value = '';
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setManualCategory('');
    setProdPrice('');
    setProdMrp('');
    setProdStock('10');
    setProdUnit('piece');
    setProdDescription('');
    setProdImages([]);
  };

  const handleEditProduct = (prod: SellerProduct) => {
    setEditingProductId(prod.id);
    setProdName(prod.name);
    setProdCategoryId(prod.categoryId || categories[0]?.id || '');
    setManualCategory('');
    setProdPrice(String(prod.price));
    setProdMrp(prod.mrp ? String(prod.mrp) : '');
    setProdStock(String(prod.stock));
    setProdUnit(prod.unit || 'piece');
    setProdDescription(prod.description || '');
    const existingImgs =
      Array.isArray(prod.images) && prod.images.length > 0
        ? prod.images
        : prod.imageUrl
          ? [prod.imageUrl]
          : [];
    setProdImages(existingImgs);
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!shop) {
      setNotice({ type: 'error', text: 'Please save your Shop Profile first.' });
      setActiveTab('profile');
      return;
    }

    setSavingProduct(true);
    setNotice(null);

    try {
      let targetCategoryId = prodCategoryId;

      if (manualCategory.trim()) {
        const catRes = await api.post<{ category: Category }>('/shops/categories', {
          nameEn: manualCategory.trim(),
          nameHi: manualCategory.trim(),
          icon: '🏷️',
        });
        const createdCat = catRes.data.category;
        targetCategoryId = createdCat.id;
        setCategories((prev) =>
          prev.some((c) => c.id === createdCat.id) ? prev : [...prev, createdCat]
        );
        setProdCategoryId(createdCat.id);
      }

      if (!targetCategoryId) {
        setNotice({ type: 'error', text: 'Please select or type a product category.' });
        setSavingProduct(false);
        return;
      }

      const payload = {
        name: prodName.trim(),
        categoryId: targetCategoryId,
        price: Number(prodPrice),
        mrp: prodMrp.trim() ? Number(prodMrp) : null,
        stock: Math.max(0, Number(prodStock) || 0),
        unit: prodUnit.trim() || 'piece',
        description: prodDescription.trim() || null,
        images: prodImages,
        imageUrl: prodImages[0] || null,
      };

      if (editingProductId) {
        const res = await api.patch<{ product: SellerProduct }>(
          `/products/${editingProductId}`,
          payload
        );
        const updated = res.data.product;
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setNotice({ type: 'success', text: `"${updated.name}" updated instantly!` });
      } else {
        const res = await api.post<{ product: SellerProduct }>('/products', payload);
        const created = res.data.product;
        setProducts((prev) => [created, ...prev]);
        setNotice({
          type: 'success',
          text: shop.isVerified
            ? `"${created.name}" is now live in your shop!`
            : `"${created.name}" saved! It will go live automatically once Admin approves your shop.`,
          showShopActions: Boolean(shop.isVerified),
        });
      }

      resetProductForm();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save product.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prod: SellerProduct) => {
    try {
      await api.delete(`/products/${prod.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== prod.id));
      if (editingProductId === prod.id) {
        resetProductForm();
      }
      setNotice({ type: 'success', text: `Deleted "${prod.name}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete product.',
      });
    }
  };

  const handleUpdateOrder = async (
    itemId: string,
    status: string,
    expectedDate?: string,
    markDateSaved = false
  ) => {
    setSavingOrderId(itemId);
    setNotice(null);
    try {
      const dateVal = expectedDate !== undefined ? expectedDate : deliveryDates[itemId] || '';
      await api.patch(`/orders/items/${itemId}/status`, {
        status,
        expectedDeliveryDate: dateVal || null,
      });
      setOrderItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, status, expectedDeliveryDate: dateVal || null }
            : item
        )
      );
      if (markDateSaved || dateVal) {
        setSavedOrderIds((prev) => ({ ...prev, [itemId]: true }));
      }
      if (status !== 'DELIVERED') {
        setNotice({
          type: 'success',
          text: dateVal
            ? `Order updated to ${status} (Expected delivery: ${dateVal}).`
            : `Order status updated to ${status}.`,
        });
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update order status.',
      });
    } finally {
      setSavingOrderId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 sm:px-6">
        <div className="h-32 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-72 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!isAuthenticated || !isSeller) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-surface p-8 shadow-sm">
          <Store className="mx-auto h-12 w-12 text-brand-600" />
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">Seller Hub Access Only</h1>
          <p className="mt-1 text-sm text-ink-600">
            Sign in with a Seller / Artisan account to set up your shop and list products.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-100">
              <Store className="h-3.5 w-3.5 text-gold-400" />
              Seller Hub
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {shop ? shop.name : 'Set Up Your Shop'}
            </h1>
            <p className="mt-1 text-xs text-brand-100 sm:text-sm">
              {shop
                ? `${shop.city} • ${products.length} products • ${activeOrdersCount} active orders`
                : 'Save your Shop Profile first to start listing products.'}
            </p>
            {shop && shop.isVerified && (
              <Link
                to={`/shop/${shop.slug}`}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Live Shop
              </Link>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === 'products'
                  ? 'bg-gold-500 text-ink-900 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === 'orders'
                  ? 'bg-gold-500 text-ink-900 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {activeOrdersCount > 0 ? `Orders (${activeOrdersCount})` : 'Orders'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                activeTab === 'profile'
                  ? 'bg-gold-500 text-ink-900 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              Shop Profile
            </button>
          </div>
        </div>
      </div>

      {shop && !shop.isVerified && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-extrabold">Your shop is under review</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Our Admin team is verifying your shop details. You can add your products and upload
              your UPI QR code now — once Admin approves your shop, your shop and all products will
              go live automatically.
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div
          className={`mt-5 flex flex-col gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between ${
            notice.type === 'success'
              ? 'border border-brand-200 bg-brand-50 text-brand-800'
              : 'border border-red-200 bg-red-50 text-red-600'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
            )}
            <span>{notice.text}</span>
          </div>
          {notice.showShopActions && shop && (
            <div className="flex flex-wrap items-center gap-2">
              {activeTab !== 'products' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  Add Products
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <Link
                to={`/shop/${shop.slug}`}
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-brand-700 shadow-2xs hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Live Shop
              </Link>
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="mt-6 space-y-8">
          {!shop ? (
            <div className="rounded-3xl border border-slate-200 bg-surface p-8 text-center shadow-sm">
              <Store className="mx-auto h-10 w-10 text-brand-600" />
              <h2 className="mt-3 text-lg font-extrabold text-ink-900">Complete Shop Profile First</h2>
              <p className="mt-1 text-sm text-ink-600">
                Save your shop details to unlock product listing.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-brand-700"
              >
                Set Up Shop Profile
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <form
                onSubmit={handleSaveProduct}
                className="rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-ink-900">
                      {editingProductId ? 'Edit Product' : 'Add New Product'}
                    </h2>
                    <p className="text-xs text-ink-600">
                      Upload HD photos up to 10 MB each — automatically optimized for fast loading.
                    </p>
                  </div>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-600 hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Product Name
                    </label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Handmade Leather Shoes"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Category
                    </label>
                    <select
                      value={prodCategoryId}
                      onChange={(e) => setProdCategoryId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {formatCategoryIcon(cat.icon)} {cat.nameEn}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={manualCategory}
                      onChange={(e) => setManualCategory(e.target.value)}
                      placeholder="Or type new category manually..."
                      className="mt-2 w-full rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="450"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      MRP (Optional)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={prodMrp}
                      onChange={(e) => setProdMrp(e.target.value)}
                      placeholder="650"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Unit
                    </label>
                    <input
                      type="text"
                      required
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                      placeholder="piece, pair, kg, set"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Add Images (Up to {MAX_PRODUCT_IMAGES} • Max 10 MB each)
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/40 px-4 py-3 text-xs font-bold text-brand-700 transition hover:bg-brand-50">
                      <ImagePlus className="h-4 w-4" />
                      {optimizingProdImg ? 'Optimizing HD Images...' : 'Choose Product Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={optimizingProdImg}
                        onChange={(e) => void handleProductImagesChange(e)}
                        className="hidden"
                      />
                    </label>

                    {prodImages.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        {prodImages.map((src, idx) => (
                          <div
                            key={`${idx}-${src.slice(0, 24)}`}
                            className="relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                          >
                            <img
                              src={src}
                              alt={`Preview ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProdImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              aria-label="Remove image"
                              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                      Short Description
                    </label>
                    <textarea
                      rows={3}
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      placeholder="Describe material, craftsmanship, size, or specialty..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingProduct || optimizingProdImg}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {savingProduct
                      ? 'Saving...'
                      : editingProductId
                        ? 'Update Product'
                        : 'Add Product'}
                  </button>
                </div>
              </form>

              <div>
                <h3 className="text-base font-extrabold text-ink-900">
                  Your Products ({products.length})
                </h3>
                {products.length === 0 ? (
                  <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-surface p-8 text-center">
                    <Package className="mx-auto h-8 w-8 text-slate-400" />
                    <p className="mt-2 text-sm font-semibold text-ink-600">
                      No products added yet. Use the form above to add your first product!
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {products.map((prod) => {
                      const thumb = getProductThumb(prod);
                      return (
                        <div
                          key={prod.id}
                          className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm"
                        >
                          <div className="aspect-[4/3] w-full bg-slate-100">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={prod.name}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-3xl text-slate-400">
                                🛍️
                              </div>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-brand-700">
                                {formatCategoryIcon(prod.category?.icon)}{' '}
                                {prod.category?.nameEn || 'Local Craft'}
                              </span>
                              <span className="font-semibold text-ink-600">
                                Stock: {prod.stock}
                              </span>
                            </div>
                            <h4 className="mt-1 line-clamp-1 text-sm font-extrabold text-ink-900">
                              {prod.name}
                            </h4>
                            <div className="mt-1 flex items-baseline gap-2">
                              <span className="text-base font-extrabold text-ink-900">
                                ₹{prod.price}
                              </span>
                              <span className="text-xs text-ink-600">/ {prod.unit}</span>
                              {prod.mrp && prod.mrp > prod.price && (
                                <span className="text-xs text-slate-400 line-through">
                                  ₹{prod.mrp}
                                </span>
                              )}
                            </div>

                            <div className="mt-4 flex items-center gap-2 pt-2">
                              <button
                                type="button"
                                onClick={() => handleEditProduct(prod)}
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 py-1.5 text-xs font-bold text-ink-900 hover:bg-slate-50"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(prod)}
                                className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-ink-900">
            Incoming Shop Orders ({orderItems.length})
          </h2>
          {orderItems.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-6 text-center text-sm text-ink-600">
              No orders received for your shop yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {orderItems.map((item) => {
                const currentStatus = item.status || 'PENDING';
                const currentDate = deliveryDates[item.id] ?? item.expectedDeliveryDate ?? '';
                const addressText = item.order?.shippingAddress || item.order?.deliveryAddress;
                const isOnline = item.order?.paymentMethod === 'ONLINE';
                const customerPhone =
                  item.order?.customerPhone || item.order?.customer?.phone || '';
                const telHref = formatDialTelHref(customerPhone);
                const isDateSaved = Boolean(savedOrderIds[item.id]);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-ink-900">
                          {item.product?.name || 'Product'} × {item.quantity}
                        </p>
                        <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-extrabold text-brand-700">
                          ₹{item.subtotal ?? (item.unitPrice ?? item.price ?? 0) * item.quantity}
                        </span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                            isOnline
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-ink-700'
                          }`}
                        >
                          {isOnline ? 'UPI QR Paid' : 'Cash on Delivery'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-600">
                        <span>
                          Order #{item.order?.orderNumber || item.id.slice(0, 8)} •{' '}
                          {item.order?.customer?.name || 'Customer'}
                        </span>
                        {customerPhone ? (
                          <span className="inline-flex items-center gap-1">
                            <span>({customerPhone})</span>
                            {telHref && (
                              <a
                                href={telHref}
                                aria-label={`Call ${item.order?.customer?.name || 'customer'}`}
                                title={`Call ${customerPhone}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-600 hover:text-white"
                              >
                                <Phone className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </span>
                        ) : (
                          <span>(N/A)</span>
                        )}
                        <span>• {item.order?.fulfillmentType || 'DELIVERY'}</span>
                      </div>

                      {addressText && (
                        <p className="text-xs text-slate-500">Address: {addressText}</p>
                      )}

                      {item.order?.paymentScreenshotUrl && (
                        <button
                          type="button"
                          onClick={() => setViewingPaymentUrl(item.order!.paymentScreenshotUrl!)}
                          className="mt-1 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Payment Screenshot
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-600" />
                        <input
                          type="date"
                          value={currentDate}
                          onChange={(e) => {
                            const nextDate = e.target.value;
                            setDeliveryDates((prev) => ({ ...prev, [item.id]: nextDate }));
                            setSavedOrderIds((prev) => ({ ...prev, [item.id]: false }));
                          }}
                          aria-label="Expected delivery date"
                          className="bg-transparent text-xs font-semibold text-ink-900 focus:outline-none"
                        />
                      </div>

                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          void handleUpdateOrder(item.id, e.target.value, currentDate, false)
                        }
                        disabled={savingOrderId === item.id}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-ink-900"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="READY">READY</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>

                      <button
                        type="button"
                        disabled={savingOrderId === item.id || isDateSaved}
                        onClick={() =>
                          void handleUpdateOrder(
                            item.id,
                            currentStatus === 'PENDING' ? 'CONFIRMED' : currentStatus,
                            currentDate,
                            true
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                          isDateSaved
                            ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60'
                        }`}
                      >
                        {savingOrderId === item.id ? (
                          'Saving...'
                        ) : currentStatus === 'PENDING' ? (
                          'Approve'
                        ) : isDateSaved ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Saved
                          </>
                        ) : (
                          'Save Date'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveShop}
          className="mt-6 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-ink-900">Shop Details</h2>
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={locatingGps}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-100 disabled:opacity-60"
            >
              <MapPin className="h-3.5 w-3.5" />
              {locatingGps ? 'Detecting GPS...' : 'Use My Live GPS Location'}
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Shop Name
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Shree Ganesh Pottery"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                City / Town
              </label>
              <input
                type="text"
                required
                value={shopCity}
                onChange={(e) => setShopCity(e.target.value)}
                placeholder="Kopargaon"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Contact Phone
              </label>
              <input
                type="tel"
                required
                value={shopPhone}
                onChange={(e) => setShopPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={shopWhatsapp}
                onChange={(e) => setShopWhatsapp(e.target.value)}
                placeholder="Optional WhatsApp number"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Full Shop Address
              </label>
              <input
                type="text"
                required
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
                placeholder="Market road, landmark, town, district"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Pincode
              </label>
              <input
                type="text"
                value={shopPincode}
                onChange={(e) => setShopPincode(e.target.value)}
                placeholder="423601"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Delivery Radius (km)
              </label>
              <input
                type="number"
                min="1"
                value={deliveryRadiusKm}
                onChange={(e) => setDeliveryRadiusKm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Latitude (For Google Maps & Nearby)
              </label>
              <input
                type="text"
                value={shopLat}
                onChange={(e) => setShopLat(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Longitude (For Google Maps & Nearby)
              </label>
              <input
                type="text"
                value={shopLng}
                onChange={(e) => setShopLng(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                About Your Shop
              </label>
              <textarea
                rows={3}
                value={shopDescription}
                onChange={(e) => setShopDescription(e.target.value)}
                placeholder="Tell customers about your craft, heritage, and local products..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Shop Cover Photo (Up to 10 MB)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/40 px-4 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50">
                  <ImagePlus className="h-4 w-4" />
                  {optimizingShopImg ? 'Optimizing Photo...' : 'Upload Shop Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={optimizingShopImg}
                    onChange={(e) => void handleShopImageChange(e)}
                    className="hidden"
                  />
                </label>
                {shopImageUrl && (
                  <div className="relative h-16 w-24 overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={shopImageUrl}
                      alt="Shop cover"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setShopImageUrl('')}
                      aria-label="Remove shop photo"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-600">
                Upload Your UPI QR Code (Direct Customer Payment)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-gold-400 bg-gold-50/50 px-4 py-2.5 text-xs font-bold text-ink-900 hover:bg-gold-50">
                  <QrCode className="h-4 w-4 text-gold-600" />
                  {optimizingQrImg ? 'Optimizing QR...' : 'Upload UPI QR Scanner'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={optimizingQrImg}
                    onChange={(e) => void handleUpiQrChange(e)}
                    className="hidden"
                  />
                </label>
                {shopUpiQrUrl && (
                  <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-white p-1">
                    <img
                      src={shopUpiQrUrl}
                      alt="Shop UPI QR"
                      className="h-full w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setShopUpiQrUrl('')}
                      aria-label="Remove UPI QR"
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
                <input
                  type="checkbox"
                  checked={supportsPickup}
                  onChange={(e) => setSupportsPickup(e.target.checked)}
                  className="h-4 w-4 accent-brand-600"
                />
                Supports Store Pickup
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900">
                <input
                  type="checkbox"
                  checked={supportsDelivery}
                  onChange={(e) => setSupportsDelivery(e.target.checked)}
                  className="h-4 w-4 accent-brand-600"
                />
                Supports Local Home Delivery
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingShop || optimizingShopImg || optimizingQrImg}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
            >
              {savingShop ? 'Saving Shop Profile...' : 'Save Shop Profile & Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {viewingPaymentUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-ink-900">Customer UPI Payment Proof</h3>
              <button
                type="button"
                onClick={() => setViewingPaymentUrl(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <img
                src={viewingPaymentUrl}
                alt="Customer payment screenshot"
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}