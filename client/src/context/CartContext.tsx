import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Product } from '../lib/api';

const CART_STORAGE_KEY = 'mitti_mart_cart';

export interface CartItem {
  productId: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  name: string;
  price: number;
  mrp: number | null;
  unit: string;
  imageUrl: string | null;
  stock: number;
  quantity: number;
}

export interface ShopCartGroup {
  shopId: string;
  shopName: string;
  shopSlug: string;
  subtotal: number;
  items: CartItem[];
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  groupedByShop: ShopCartGroup[];
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const readStoredCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (quantity <= 0 || product.stock <= 0) return;

    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: nextQty, stock: product.stock, price: product.price }
            : item
        );
      }

      const newItem: CartItem = {
        productId: product.id,
        shopId: product.shopId,
        shopName: product.shop?.name || 'Local Artisan Shop',
        shopSlug: product.shop?.slug || product.shopId,
        name: product.name,
        price: product.price,
        mrp: product.mrp,
        unit: product.unit,
        imageUrl: product.imageUrl,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      };

      return [...prev, newItem];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      return prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((item) => item.productId === productId)?.quantity ?? 0,
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () => Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100,
    [items]
  );

  const groupedByShop = useMemo<ShopCartGroup[]>(() => {
    const map = new Map<string, ShopCartGroup>();
    for (const item of items) {
      const group = map.get(item.shopId);
      if (group) {
        group.items.push(item);
        group.subtotal = Math.round((group.subtotal + item.price * item.quantity) * 100) / 100;
      } else {
        map.set(item.shopId, {
          shopId: item.shopId,
          shopName: item.shopName,
          shopSlug: item.shopSlug,
          subtotal: Math.round(item.price * item.quantity * 100) / 100,
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalAmount,
        groupedByShop,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}