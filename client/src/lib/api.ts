const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

export const TOKEN_KEY = 'mitti_mart_token';

export type UserRole = 'CUSTOMER' | 'SUPPLIER' | 'ADMIN';
export type PaymentMethod = 'COD' | 'ONLINE';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';
export type FulfillmentType = 'DELIVERY' | 'PICKUP';
export type OrderItemStatus = 'PENDING' | 'CONFIRMED' | 'READY' | 'DELIVERED' | 'CANCELLED';

export interface ShopSummary {
  id: string;
  name: string;
  slug: string;
  isVerified: boolean;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  preferredLang: 'en' | 'hi' | string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  isActive: boolean;
  createdAt: string;
  shop?: ShopSummary | null;
}

export interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  icon: string;
  sortOrder: number;
  _count?: { products: number };
}

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string;
  whatsapp: string | null;
  address: string;
  city: string;
  pincode: string | null;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  deliveryRadiusKm: number;
  isVerified: boolean;
  isActive: boolean;
  distanceKm?: number | null;
  owner?: { id: string; name: string; email?: string };
  products?: Product[];
  _count?: { products: number; orderItems?: number };
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user?: { id: string; name: string };
}

export interface Product {
  id: string;
  shopId: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  mrp: number | null;
  stock: number;
  unit: string;
  imageUrl: string | null;
  isAvailable: boolean;
  distanceKm?: number | null;
  avgRating?: number;
  reviewCount?: number;
  category?: Category;
  shop?: Pick<
    Shop,
    | 'id'
    | 'name'
    | 'slug'
    | 'city'
    | 'phone'
    | 'whatsapp'
    | 'latitude'
    | 'longitude'
    | 'supportsPickup'
    | 'supportsDelivery'
    | 'isVerified'
  > & { address?: string; deliveryRadiusKm?: number };
  reviews?: Review[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  shopId: string;
  quantity: number;
  unitPrice: number;
  status: OrderItemStatus;
  createdAt: string;
  product?: { id: string; name: string; unit: string; imageUrl: string | null };
  shop?: { id: string; name: string; slug: string; phone: string; whatsapp: string | null; address?: string };
  order?: {
    id: string;
    orderNumber: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    fulfillmentType: FulfillmentType;
    shippingAddress: string | null;
    customerPhone: string;
    notes: string | null;
    createdAt: string;
    customer?: { id: string; name: string; email: string };
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  fulfillmentType: FulfillmentType;
  shippingAddress: string | null;
  customerPhone: string;
  notes: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: 'Unexpected server response.',
  }))) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};