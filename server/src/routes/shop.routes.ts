import { Router, Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.middleware';
import { calculateDistanceKm, parseCoordinate } from '../utils/distance';

const router = Router();

const makeSlug = (text: string): string => {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'shop'}-${suffix}`;
};

const toCategorySlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// GET /api/v1/shops/categories
router.get('/categories', async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    console.error('Fetch categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load categories.',
    });
  }
});

// POST /api/v1/shops/categories (Create or reuse category)
router.post(
  '/categories',
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { nameEn, nameHi, slug, icon } = req.body as {
        nameEn?: string;
        nameHi?: string;
        slug?: string;
        icon?: string;
      };

      const cleanNameEn = nameEn?.trim();
      if (!cleanNameEn) {
        res.status(400).json({
          success: false,
          message: 'Category name is required.',
        });
        return;
      }

      const normalizedSlug = toCategorySlug(slug || cleanNameEn) || `category-${Date.now()}`;

      const existing = await prisma.category.findFirst({
        where: {
          OR: [
            { slug: normalizedSlug },
            { nameEn: { equals: cleanNameEn, mode: 'insensitive' } },
          ],
        },
      });

      if (existing) {
        res.status(200).json({
          success: true,
          message: 'Category already exists.',
          data: { category: existing },
        });
        return;
      }

      const count = await prisma.category.count();

      const category = await prisma.category.create({
        data: {
          nameEn: cleanNameEn,
          nameHi: nameHi?.trim() || cleanNameEn,
          slug: normalizedSlug,
          icon: icon?.trim() || '🛍️',
          sortOrder: count + 1,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: { category },
      });
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create category.',
      });
    }
  }
);

// DELETE /api/v1/shops/categories/:id (Admin only)
router.delete(
  '/categories/:id',
  requireAuth,
  requireRole(UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const categoryId = String(req.params.id);

      const existing = await prisma.category.findUnique({
        where: { id: categoryId },
        include: { _count: { select: { products: true } } },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          message: 'Category not found.',
        });
        return;
      }

      if (existing._count.products > 0) {
        res.status(409).json({
          success: false,
          message: 'Cannot delete a category that already has products.',
        });
        return;
      }

      await prisma.category.delete({
        where: { id: categoryId },
      });

      res.status(200).json({
        success: true,
        message: 'Category deleted successfully.',
      });
    } catch (error) {
      console.error('Delete category error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete category.',
      });
    }
  }
);

// GET /api/v1/shops/my-shop (Supplier / Admin)
router.get(
  '/my-shop',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shop = await prisma.shop.findUnique({
        where: { ownerId: req.user!.userId },
        include: {
          _count: {
            select: { products: true, orderItems: true },
          },
        },
      });

      res.status(200).json({
        success: true,
        data: { shop },
      });
    } catch (error) {
      console.error('Fetch my-shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch your shop.',
      });
    }
  }
);

// GET /api/v1/shops (Public Nearby Discovery with Haversine sorting)
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userLat = parseCoordinate(req.query.lat);
    const userLng = parseCoordinate(req.query.lng);
    const maxDistanceKm = parseCoordinate(req.query.maxDistanceKm);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const verifiedOnly = req.query.verifiedOnly === 'true';

    const shops = await prisma.shop.findMany({
      where: {
        isActive: true,
        ...(verifiedOnly ? { isVerified: true } : {}),
        ...(city ? { city: { contains: city, mode: 'insensitive' } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { address: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        owner: {
          select: { id: true, name: true },
        },
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enriched = shops.map((shop) => {
      const distanceKm =
        userLat !== null && userLng !== null
          ? calculateDistanceKm(userLat, userLng, shop.latitude, shop.longitude)
          : null;

      return {
        ...shop,
        distanceKm,
      };
    });

    const filtered =
      maxDistanceKm !== null && userLat !== null && userLng !== null
        ? enriched.filter((shop) => shop.distanceKm !== null && shop.distanceKm <= maxDistanceKm)
        : enriched;

    if (userLat !== null && userLng !== null) {
      filtered.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    res.status(200).json({
      success: true,
      data: {
        count: filtered.length,
        shops: filtered,
      },
    });
  } catch (error) {
    console.error('List shops error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load shops.',
    });
  }
});

// POST /api/v1/shops (Create Shop for Supplier)
router.post(
  '/',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const existing = await prisma.shop.findUnique({
        where: { ownerId: req.user!.userId },
        select: { id: true },
      });

      if (existing) {
        res.status(409).json({
          success: false,
          message: 'You already have a registered shop. Update it instead.',
        });
        return;
      }

      const {
        name,
        description,
        phone,
        whatsapp,
        address,
        city,
        pincode,
        latitude,
        longitude,
        imageUrl,
        supportsPickup,
        supportsDelivery,
        deliveryRadiusKm,
      } = req.body as {
        name?: string;
        description?: string;
        phone?: string;
        whatsapp?: string;
        address?: string;
        city?: string;
        pincode?: string;
        latitude?: number;
        longitude?: number;
        imageUrl?: string;
        supportsPickup?: boolean;
        supportsDelivery?: boolean;
        deliveryRadiusKm?: number;
      };

      const lat = parseCoordinate(latitude);
      const lng = parseCoordinate(longitude);

      if (!name?.trim() || !phone?.trim() || !address?.trim() || lat === null || lng === null) {
        res.status(400).json({
          success: false,
          message: 'Shop name, phone, address, latitude, and longitude are required.',
        });
        return;
      }

      const shop = await prisma.shop.create({
        data: {
          ownerId: req.user!.userId,
          name: name.trim(),
          slug: makeSlug(name),
          description: description?.trim() || null,
          phone: phone.trim(),
          whatsapp: whatsapp?.trim() || null,
          address: address.trim(),
          city: city?.trim() || 'India',
          pincode: pincode?.trim() || null,
          latitude: lat,
          longitude: lng,
          imageUrl: imageUrl?.trim() || null,
          supportsPickup: supportsPickup ?? true,
          supportsDelivery: supportsDelivery ?? true,
          deliveryRadiusKm:
            typeof deliveryRadiusKm === 'number' && deliveryRadiusKm > 0 ? deliveryRadiusKm : 10,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Shop created successfully.',
        data: { shop },
      });
    } catch (error) {
      console.error('Create shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create shop.',
      });
    }
  }
);

// PATCH /api/v1/shops/my-shop (Update Supplier's Shop)
router.patch(
  '/my-shop',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const existing = await prisma.shop.findUnique({
        where: { ownerId: req.user!.userId },
        select: { id: true },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          message: 'No shop found for your account.',
        });
        return;
      }

      const {
        name,
        description,
        phone,
        whatsapp,
        address,
        city,
        pincode,
        latitude,
        longitude,
        imageUrl,
        supportsPickup,
        supportsDelivery,
        deliveryRadiusKm,
      } = req.body as {
        name?: string;
        description?: string;
        phone?: string;
        whatsapp?: string;
        address?: string;
        city?: string;
        pincode?: string;
        latitude?: number;
        longitude?: number;
        imageUrl?: string;
        supportsPickup?: boolean;
        supportsDelivery?: boolean;
        deliveryRadiusKm?: number;
      };

      const lat = latitude !== undefined ? parseCoordinate(latitude) : undefined;
      const lng = longitude !== undefined ? parseCoordinate(longitude) : undefined;

      const updatedShop = await prisma.shop.update({
        where: { id: existing.id },
        data: {
          ...(name?.trim() ? { name: name.trim() } : {}),
          ...(description !== undefined ? { description: description?.trim() || null } : {}),
          ...(phone?.trim() ? { phone: phone.trim() } : {}),
          ...(whatsapp !== undefined ? { whatsapp: whatsapp?.trim() || null } : {}),
          ...(address?.trim() ? { address: address.trim() } : {}),
          ...(city?.trim() ? { city: city.trim() } : {}),
          ...(pincode !== undefined ? { pincode: pincode?.trim() || null } : {}),
          ...(lat !== undefined && lat !== null ? { latitude: lat } : {}),
          ...(lng !== undefined && lng !== null ? { longitude: lng } : {}),
          ...(imageUrl !== undefined ? { imageUrl: imageUrl?.trim() || null } : {}),
          ...(typeof supportsPickup === 'boolean' ? { supportsPickup } : {}),
          ...(typeof supportsDelivery === 'boolean' ? { supportsDelivery } : {}),
          ...(typeof deliveryRadiusKm === 'number' && deliveryRadiusKm > 0
            ? { deliveryRadiusKm }
            : {}),
        },
      });

      res.status(200).json({
        success: true,
        message: 'Shop updated successfully.',
        data: { shop: updatedShop },
      });
    } catch (error) {
      console.error('Update shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update shop.',
      });
    }
  }
);

// GET /api/v1/shops/:slugOrId (Public Shop Details + Products)
router.get('/:slugOrId', async (req: Request, res: Response): Promise<void> => {
  try {
    const slugOrId = String(req.params.slugOrId);
    const userLat = parseCoordinate(req.query.lat);
    const userLng = parseCoordinate(req.query.lng);

    const shop = await prisma.shop.findFirst({
      where: {
        isActive: true,
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
      include: {
        owner: {
          select: { id: true, name: true },
        },
        products: {
          where: { isAvailable: true },
          include: {
            category: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!shop) {
      res.status(404).json({
        success: false,
        message: 'Shop not found.',
      });
      return;
    }

    const distanceKm =
      userLat !== null && userLng !== null
        ? calculateDistanceKm(userLat, userLng, shop.latitude, shop.longitude)
        : null;

    res.status(200).json({
      success: true,
      data: {
        shop: {
          ...shop,
          distanceKm,
        },
      },
    });
  } catch (error) {
    console.error('Fetch shop details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load shop details.',
    });
  }
});

// PATCH /api/v1/shops/:id/verify (Admin Moderation)
router.patch(
  '/:id/verify',
  requireAuth,
  requireRole(UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shopId = String(req.params.id);
      const { isVerified, isActive } = req.body as {
        isVerified?: boolean;
        isActive?: boolean;
      };

      const updated = await prisma.shop.update({
        where: { id: shopId },
        data: {
          ...(typeof isVerified === 'boolean' ? { isVerified } : {}),
          ...(typeof isActive === 'boolean' ? { isActive } : {}),
        },
      });

      res.status(200).json({
        success: true,
        message: 'Shop status updated.',
        data: { shop: updated },
      });
    } catch (error) {
      console.error('Verify shop error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update shop status.',
      });
    }
  }
);

export default router;