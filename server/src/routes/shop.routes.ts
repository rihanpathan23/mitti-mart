import { Router, Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.middleware';
import { calculateDistanceKm, parseCoordinate } from '../utils/distance';

const router = Router();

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

const normalizeCategoryIcon = (icon?: string | null): string => {
  if (!icon) return '🛍️';
  const trimmed = icon.trim();
  if (!trimmed) return '🛍️';
  return ICON_EMOJI_MAP[trimmed.toLowerCase()] || trimmed;
};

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

    const normalizedCategories = categories.map((cat) => ({
      ...cat,
      icon: normalizeCategoryIcon(cat.icon),
    }));

    res.status(200).json({
      success: true,
      data: { categories: normalizedCategories },
    });
  } catch (error) {
    console.error('Fetch categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load categories.',
    });
  }
});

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
          data: {
            category: {
              ...existing,
              icon: normalizeCategoryIcon(existing.icon),
            },
          },
        });
        return;
      }

      const count = await prisma.category.count();

      const category = await prisma.category.create({
        data: {
          nameEn: cleanNameEn,
          nameHi: nameHi?.trim() || cleanNameEn,
          slug: normalizedSlug,
          icon: normalizeCategoryIcon(icon),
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

      let movedToName: string | null = null;

      await prisma.$transaction(async (tx) => {
        if (existing._count.products > 0) {
          let fallbackCategory = await tx.category.findFirst({
            where: {
              id: { not: categoryId },
              slug: { in: ['other', 'general', 'local-craft'] },
            },
            orderBy: { sortOrder: 'asc' },
          });

          if (!fallbackCategory) {
            fallbackCategory = await tx.category.findFirst({
              where: { id: { not: categoryId } },
              orderBy: { sortOrder: 'asc' },
            });
          }

          if (!fallbackCategory) {
            fallbackCategory = await tx.category.create({
              data: {
                nameEn: 'Other',
                nameHi: 'अन्य',
                slug: 'other',
                icon: '🛍️',
                sortOrder: 999,
              },
            });
          }

          movedToName = fallbackCategory.nameEn;

          await tx.product.updateMany({
            where: { categoryId },
            data: { categoryId: fallbackCategory.id },
          });
        }

        await tx.category.delete({
          where: { id: categoryId },
        });
      });

      res.status(200).json({
        success: true,
        message:
          existing._count.products > 0 && movedToName
            ? `Category deleted. ${existing._count.products} product(s) moved to "${movedToName}".`
            : 'Category deleted successfully.',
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

const upsertMyShopHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.shop.findUnique({
      where: { ownerId: req.user!.userId },
      select: { id: true },
    });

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
      upiQrUrl,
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
      upiQrUrl?: string;
      supportsPickup?: boolean;
      supportsDelivery?: boolean;
      deliveryRadiusKm?: number;
    };

    const lat = latitude !== undefined ? parseCoordinate(latitude) : null;
    const lng = longitude !== undefined ? parseCoordinate(longitude) : null;

    if (!existing) {
      if (!name?.trim() || !phone?.trim() || !address?.trim()) {
        res.status(400).json({
          success: false,
          message: 'Shop name, phone, and address are required.',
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
          latitude: lat ?? 19.8833,
          longitude: lng ?? 74.4833,
          imageUrl: imageUrl?.trim() || null,
          upiQrUrl: upiQrUrl?.trim() || null,
          supportsPickup: supportsPickup ?? true,
          supportsDelivery: supportsDelivery ?? true,
          deliveryRadiusKm:
            typeof deliveryRadiusKm === 'number' && deliveryRadiusKm > 0 ? deliveryRadiusKm : 10,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Shop submitted for Admin review. Once approved, your shop will go live.',
        data: { shop },
      });
      return;
    }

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
        ...(lat !== null ? { latitude: lat } : {}),
        ...(lng !== null ? { longitude: lng } : {}),
        ...(imageUrl !== undefined ? { imageUrl: imageUrl?.trim() || null } : {}),
        ...(upiQrUrl !== undefined ? { upiQrUrl: upiQrUrl?.trim() || null } : {}),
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
    console.error('Upsert my-shop error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save shop profile.',
    });
  }
};

router.post(
  '/my-shop',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  upsertMyShopHandler
);
router.patch(
  '/my-shop',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  upsertMyShopHandler
);
router.put(
  '/my-shop',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  upsertMyShopHandler
);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userLat = parseCoordinate(req.query.lat);
    const userLng = parseCoordinate(req.query.lng);
    const maxDistanceKm = parseCoordinate(req.query.maxDistanceKm);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const includeUnverified = req.query.includeUnverified === 'true';

    const shops = await prisma.shop.findMany({
      where: {
        ...(includeUnverified ? {} : { isActive: true, isVerified: true }),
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

router.post(
  '/',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  upsertMyShopHandler
);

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