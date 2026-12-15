import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext';

export interface CartShopMeta {
  id?: string;
  name?: string;
  slug?: string;
  city?: string;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  supportsPickup?: boolean;
  supportsDelivery?: boolean;
}

export interface CartProductSnapshot {
  id: string;
  name: string;
  price: number;
  unit: string;
  stock?: number;
  imageUrl?: string | null;
  shopId?: string;
  shop?: CartShopMeta | null;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  imageUrl: string | null;
  shopId?: string;
  shop: CartShopMeta | null;
  product: CartProductSnapshot;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  totalItems: number;
  subtotal: number;
  totalAmount: number;
  addItem: (product: unknown, quantity?: number) => void;
  addToCart: (product: unknown, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateQty: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  getItemQuantity: (productId: string) => number;
  clearCart: () => void;
}

const LEGACY_CART_KEY = 'mitti_mart_cart';
const getUserCartKey = (userId: string) => `mitti_mart_cart_${userId}`;

const CartContext = createContext<CartContextValue | undefined>(undefined);

function extractCartItem(rawProduct: unknown, quantity = 1): CartItem | null {
  if (!rawProduct || typeof rawProduct !== 'object') return null;
  const record = rawProduct as Record<string, unknown>;
  const nested =
    record.product && typeof record.product === 'object'
      ? (record.product as Record<string, unknown>)
      : record;

  const productId = String(nested.id ?? record.productId ?? record.id ?? '');
  if (!productId) return null;

  const imgs = Array.isArray(nested.images) ? nested.images : [];
  const imageUrl =
    typeof imgs[0] === 'string' && imgs[0]
      ? imgs[0]
      : typeof nested.imageUrl === 'string'
        ? nested.imageUrl
        : typeof record.imageUrl === 'string'
          ? record.imageUrl
          : null;

  const rawShop =
    nested.shop && typeof nested.shop === 'object'
      ? (nested.shop as Record<string, unknown>)
      : record.shop && typeof record.shop === 'object'
        ? (record.shop as Record<string, unknown>)
        : null;

  const shop: CartShopMeta | null = rawShop
    ? {
        id: rawShop.id ? String(rawShop.id) : undefined,
        name: rawShop.name ? String(rawShop.name) : undefined,
        slug: rawShop.slug ? String(rawShop.slug) : undefined,
        city: rawShop.city ? String(rawShop.city) : undefined,
        address: rawShop.address ? String(rawShop.address) : undefined,
        phone: rawShop.phone ? String(rawShop.phone) : undefined,
        latitude: typeof rawShop.latitude === 'number' ? rawShop.latitude : undefined,
        longitude: typeof rawShop.longitude === 'number' ? rawShop.longitude : undefined,
        supportsPickup:
          typeof rawShop.supportsPickup === 'boolean' ? rawShop.supportsPickup : undefined,
        supportsDelivery:
          typeof rawShop.supportsDelivery === 'boolean' ? rawShop.supportsDelivery : undefined,
      }
    : null;

  const name = String(nested.name ?? record.name ?? 'Artisan Product');
  const price = Number(nested.price ?? record.price ?? 0);
  const unit = String(nested.unit ?? record.unit ?? 'piece');
  const shopId = nested.shopId
    ? String(nested.shopId)
    : record.shopId
      ? String(record.shopId)
      : shop?.id;
  const stock = typeof nested.stock === 'number' ? nested.stock : undefined;
  const safeQty = Math.max(1, Number(quantity) || 1);

  return {
    productId,
    name,
    price,
    unit,
    quantity: safeQty,
    imageUrl,
    shopId,
    shop,
    product: {
      id: productId,
      name,
      price,
      unit,
      stock,
      imageUrl,
      shopId,
      shop,
    },
  };
}

function readUserCart(userId: string): CartItem[] {
  try {
    const raw = localStorage.getItem(getUserCartKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const qty = Number((entry as Record<string, unknown>).quantity ?? 1);
        return extractCartItem(entry, qty);
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function writeUserCart(userId: string, items: CartItem[]): void {
  try {
    localStorage.setItem(getUserCartKey(userId), JSON.stringify(items));
  } catch {
    try {
      const compact = items.map((item) => ({
        ...item,
        imageUrl: item.imageUrl && item.imageUrl.length < 5000 ? item.imageUrl : null,
        product: {
          ...item.product,
          imageUrl:
            item.product.imageUrl && item.product.imageUrl.length < 5000
              ? item.product.imageUrl
              : null,
        },
      }));
      localStorage.setItem(getUserCartKey(userId), JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const activeUserId = isAuthenticated && user?.id ? user.id : null;
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_CART_KEY);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (!activeUserId) {
      setItems([]);
      return;
    }
    setItems(readUserCart(activeUserId));
  }, [activeUserId]);

  const persistItems = useCallback(
    (updater: (prev: CartItem[]) => CartItem[]) => {
      if (!activeUserId) {
        setItems([]);
        return;
      }
      setItems((prev) => {
        const next = updater(prev);
        writeUserCart(activeUserId, next);
        return next;
      });
    },
    [activeUserId]
  );

  const addItem = useCallback(
    (rawProduct: unknown, quantity = 1) => {
      if (!activeUserId) return;
      const incoming = extractCartItem(rawProduct, quantity);
      if (!incoming) return;

      persistItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.productId === incoming.productId);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  quantity: item.quantity + incoming.quantity,
                  shop: incoming.shop || item.shop,
                  shopId: incoming.shopId || item.shopId,
                  imageUrl: incoming.imageUrl || item.imageUrl,
                  product: {
                    ...item.product,
                    shop: incoming.shop || item.product.shop,
                    shopId: incoming.shopId || item.product.shopId,
                    imageUrl: incoming.imageUrl || item.product.imageUrl,
                  },
                }
              : item
          );
        }
        return [...prev, incoming];
      });
    },
    [activeUserId, persistItems]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      persistItems((prev) => {
        if (quantity <= 0) {
          return prev.filter((item) => item.productId !== productId);
        }
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        );
      });
    },
    [persistItems]
  );

  const removeItem = useCallback(
    (productId: string) => {
      persistItems((prev) => prev.filter((item) => item.productId !== productId));
    },
    [persistItems]
  );

  const getItemQuantity = useCallback(
    (productId: string) => {
      const found = items.find((item) => item.productId === productId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const clearCart = useCallback(() => {
    if (!activeUserId) {
      setItems([]);
      return;
    }
    setItems([]);
    try {
      localStorage.removeItem(getUserCartKey(activeUserId));
    } catch {
      // Ignore
    }
  }, [activeUserId]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      totalItems: itemCount,
      subtotal,
      totalAmount: subtotal,
      addItem,
      addToCart: addItem,
      updateQuantity,
      updateQty: updateQuantity,
      removeItem,
      removeFromCart: removeItem,
      getItemQuantity,
      clearCart,
    }),
    [items, itemCount, subtotal, addItem, updateQuantity, removeItem, getItemQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}