import { Router, Response } from 'express';
import {
  FulfillmentType,
  OrderItemStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.middleware';

const router = Router();

const generateOrderNumber = (): string => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MM-${datePart}-${randomPart}`;
};

const VALID_ITEM_STATUSES = new Set<OrderItemStatus>([
  OrderItemStatus.PENDING,
  OrderItemStatus.CONFIRMED,
  OrderItemStatus.READY,
  OrderItemStatus.DELIVERED,
  OrderItemStatus.CANCELLED,
]);

// POST /api/v1/orders (Place Multi-Seller Order)
router.post('/', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      items,
      paymentMethod,
      fulfillmentType,
      shippingAddress,
      customerPhone,
      notes,
    } = req.body as {
      items?: Array<{ productId?: string; quantity?: number }>;
      paymentMethod?: PaymentMethod;
      fulfillmentType?: FulfillmentType;
      shippingAddress?: string;
      customerPhone?: string;
      notes?: string;
    };

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Order must contain at least one item.',
      });
      return;
    }

    if (!customerPhone?.trim()) {
      res.status(400).json({
        success: false,
        message: 'Customer phone number is required.',
      });
      return;
    }

    const chosenFulfillment: FulfillmentType =
      fulfillmentType === FulfillmentType.PICKUP
        ? FulfillmentType.PICKUP
        : FulfillmentType.DELIVERY;

    if (chosenFulfillment === FulfillmentType.DELIVERY && !shippingAddress?.trim()) {
      res.status(400).json({
        success: false,
        message: 'Shipping address is required for delivery orders.',
      });
      return;
    }

    const chosenPayment: PaymentMethod =
      paymentMethod === PaymentMethod.ONLINE ? PaymentMethod.ONLINE : PaymentMethod.COD;

    // Normalize and merge duplicate productIds in cart
    const quantityByProduct = new Map<string, number>();
    for (const item of items) {
      const pid = item.productId?.trim();
      const qty = typeof item.quantity === 'number' ? Math.floor(item.quantity) : 0;
      if (!pid || qty <= 0) {
        res.status(400).json({
          success: false,
          message: 'Each order item must have a valid productId and quantity > 0.',
        });
        return;
      }
      quantityByProduct.set(pid, (quantityByProduct.get(pid) ?? 0) + qty);
    }

    const productIds = Array.from(quantityByProduct.keys());

    const createdOrder = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          isAvailable: true,
          shop: { isActive: true },
        },
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          shopId: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new Error('One or more products are unavailable.');
      }

      let totalAmount = 0;
      const orderItemsData: Array<{
        productId: string;
        shopId: string;
        quantity: number;
        unitPrice: number;
      }> = [];

      for (const product of products) {
        const requestedQty = quantityByProduct.get(product.id) ?? 0;

        if (product.stock < requestedQty) {
          throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: requestedQty } },
        });

        totalAmount += product.price * requestedQty;
        orderItemsData.push({
          productId: product.id,
          shopId: product.shopId,
          quantity: requestedQty,
          unitPrice: product.price,
        });
      }

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: req.user!.userId,
          totalAmount: Math.round(totalAmount * 100) / 100,
          paymentMethod: chosenPayment,
          paymentStatus:
            chosenPayment === PaymentMethod.ONLINE ? PaymentStatus.PENDING : PaymentStatus.PENDING,
          fulfillmentType: chosenFulfillment,
          shippingAddress: shippingAddress?.trim() || null,
          customerPhone: customerPhone.trim(),
          notes: notes?.trim() || null,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, unit: true, imageUrl: true },
              },
              shop: {
                select: { id: true, name: true, slug: true, phone: true, whatsapp: true },
              },
            },
          },
        },
      });
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: { order: createdOrder },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to place order.';
    const isClientError =
      message.includes('unavailable') || message.includes('Insufficient stock');

    if (!isClientError) {
      console.error('Create order error:', error);
    }

    res.status(isClientError ? 400 : 500).json({
      success: false,
      message,
    });
  }
});

// GET /api/v1/orders/my-orders (Customer Order History)
router.get('/my-orders', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.user!.userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, unit: true, imageUrl: true },
            },
            shop: {
              select: { id: true, name: true, slug: true, phone: true, whatsapp: true, address: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    console.error('Fetch my-orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load your orders.',
    });
  }
});

// GET /api/v1/orders/seller-orders (Supplier Incoming Order Items)
router.get(
  '/seller-orders',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shop = await prisma.shop.findUnique({
        where: { ownerId: req.user!.userId },
        select: { id: true },
      });

      if (!shop) {
        res.status(200).json({
          success: true,
          data: { orderItems: [] },
        });
        return;
      }

      const orderItems = await prisma.orderItem.findMany({
        where: { shopId: shop.id },
        include: {
          product: {
            select: { id: true, name: true, unit: true, imageUrl: true },
          },
          order: {
            select: {
              id: true,
              orderNumber: true,
              paymentMethod: true,
              paymentStatus: true,
              fulfillmentType: true,
              shippingAddress: true,
              customerPhone: true,
              notes: true,
              createdAt: true,
              customer: {
                select: { id: true, name: true, email: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: { orderItems },
      });
    } catch (error) {
      console.error('Fetch seller-orders error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load shop orders.',
      });
    }
  }
);

// PATCH /api/v1/orders/items/:itemId/status (Supplier / Admin Fulfillment Update)
router.patch(
  '/items/:itemId/status',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const itemId = String(req.params.itemId);
      const { status } = req.body as { status?: OrderItemStatus };

      if (!status || !VALID_ITEM_STATUSES.has(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid order item status.',
        });
        return;
      }

      const existing = await prisma.orderItem.findUnique({
        where: { id: itemId },
        include: {
          shop: { select: { ownerId: true } },
        },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          message: 'Order item not found.',
        });
        return;
      }

      if (req.user!.role !== UserRole.ADMIN && existing.shop.ownerId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          message: 'You can only update orders belonging to your own shop.',
        });
        return;
      }

      const updatedItem = await prisma.$transaction(async (tx) => {
        // Restore stock if cancelling an active item
        if (
          status === OrderItemStatus.CANCELLED &&
          existing.status !== OrderItemStatus.CANCELLED
        ) {
          await tx.product.update({
            where: { id: existing.productId },
            data: { stock: { increment: existing.quantity } },
          });
        }

        return tx.orderItem.update({
          where: { id: itemId },
          data: { status },
          include: {
            product: { select: { id: true, name: true } },
          },
        });
      });

      res.status(200).json({
        success: true,
        message: 'Order item status updated.',
        data: { orderItem: updatedItem },
      });
    } catch (error) {
      console.error('Update order item status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update order status.',
      });
    }
  }
);

// GET /api/v1/orders/admin/overview (Admin Dashboard Stats & Moderation)
router.get(
  '/admin/overview',
  requireAuth,
  requireRole(UserRole.ADMIN),
  async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
      const [
        totalUsers,
        totalShops,
        pendingShopsCount,
        totalProducts,
        totalOrders,
        revenueAgg,
        shops,
        recentOrders,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.shop.count(),
        prisma.shop.count({ where: { isVerified: false } }),
        prisma.product.count(),
        prisma.order.count(),
        prisma.order.aggregate({ _sum: { totalAmount: true } }),
        prisma.shop.findMany({
          include: {
            owner: { select: { id: true, name: true, email: true } },
            _count: { select: { products: true, orderItems: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.order.findMany({
          take: 15,
          include: {
            customer: { select: { id: true, name: true, email: true } },
            _count: { select: { items: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      res.status(200).json({
        success: true,
        data: {
          stats: {
            totalUsers,
            totalShops,
            pendingShopsCount,
            totalProducts,
            totalOrders,
            totalRevenue: revenueAgg._sum.totalAmount ?? 0,
          },
          shops,
          recentOrders,
        },
      });
    } catch (error) {
      console.error('Admin overview error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load admin overview.',
      });
    }
  }
);

export default router;