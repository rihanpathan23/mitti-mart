import { Router, Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.middleware';
import { calculateDistanceKm, parseCoordinate } from '../utils/distance';

const router = Router();

const makeProductSlug = (name: string): string => {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'product'}-${suffix}`;
};

// GET /api/v1/products/my-products (Supplier's own inventory)
router.get(
  '/my-products',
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
          data: { products: [] },
        });
        return;
      }

      const products = await prisma.product.findMany({
        where: { shopId: shop.id },
        include: {
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.status(200).json({
        success: true,
        data: { products },
      });
    } catch (error) {
      console.error('Fetch my-products error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to load your products.',
      });
    }
  }
);

// GET /api/v1/products (Public Product Discovery + Haversine Sorting)
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userLat = parseCoordinate(req.query.lat);
    const userLng = parseCoordinate(req.query.lng);
    const minPrice = parseCoordinate(req.query.minPrice);
    const maxPrice = parseCoordinate(req.query.maxPrice);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const shopId = typeof req.query.shopId === 'string' ? req.query.shopId.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'nearby';

    const products = await prisma.product.findMany({
      where: {
        isAvailable: true,
        shop: { isActive: true },
        ...(shopId ? { shopId } : {}),
        ...(category
          ? {
              category: {
                OR: [{ slug: category }, { id: category }],
              },
            }
          : {}),
        ...(minPrice !== null || maxPrice !== null
          ? {
              price: {
                ...(minPrice !== null ? { gte: minPrice } : {}),
                ...(maxPrice !== null ? { lte: maxPrice } : {}),
              },
            }
          : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { shop: { name: { contains: search, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            city: true,
            phone: true,
            whatsapp: true,
            latitude: true,
            longitude: true,
            supportsPickup: true,
            supportsDelivery: true,
            isVerified: true,
          },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enriched = products.map(({ reviews, ...product }) => {
      const distanceKm =
        userLat !== null && userLng !== null
          ? calculateDistanceKm(userLat, userLng, product.shop.latitude, product.shop.longitude)
          : null;

      const reviewCount = reviews.length;
      const avgRating =
        reviewCount > 0
          ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
          : 0;

      return {
        ...product,
        distanceKm,
        reviewCount,
        avgRating,
      };
    });

    if (sort === 'price_asc') {
      enriched.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      enriched.sort((a, b) => b.price - a.price);
    } else if (sort === 'nearby' && userLat !== null && userLng !== null) {
      enriched.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    res.status(200).json({
      success: true,
      data: {
        count: enriched.length,
        products: enriched,
      },
    });
  } catch (error) {
    console.error('List products error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load products.',
    });
  }
});

// GET /api/v1/products/:id (Public Product Details)
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const productId = String(req.params.id);
    const userLat = parseCoordinate(req.query.lat);
    const userLng = parseCoordinate(req.query.lng);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            phone: true,
            whatsapp: true,
            address: true,
            city: true,
            latitude: true,
            longitude: true,
            supportsPickup: true,
            supportsDelivery: true,
            deliveryRadiusKm: true,
            isVerified: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
      return;
    }

    const distanceKm =
      userLat !== null && userLng !== null
        ? calculateDistanceKm(userLat, userLng, product.shop.latitude, product.shop.longitude)
        : null;

    const reviewCount = product.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Math.round((product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) /
          10
        : 0;

    res.status(200).json({
      success: true,
      data: {
        product: {
          ...product,
          distanceKm,
          reviewCount,
          avgRating,
        },
      },
    });
  } catch (error) {
    console.error('Fetch product details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load product details.',
    });
  }
});

// POST /api/v1/products (Supplier Create Product)
router.post(
  '/',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shop = await prisma.shop.findUnique({
        where: { ownerId: req.user!.userId },
        select: { id: true },
      });

      if (!shop) {
        res.status(400).json({
          success: false,
          message: 'Please create your shop profile before adding products.',
        });
        return;
      }

      const {
        categoryId,
        name,
        description,
        price,
        mrp,
        stock,
        unit,
        imageUrl,
        isAvailable,
      } = req.body as {
        categoryId?: string;
        name?: string;
        description?: string;
        price?: number;
        mrp?: number;
        stock?: number;
        unit?: string;
        imageUrl?: string;
        isAvailable?: boolean;
      };

      const parsedPrice = parseCoordinate(price);

      if (!categoryId?.trim() || !name?.trim() || parsedPrice === null || parsedPrice <= 0) {
        res.status(400).json({
          success: false,
          message: 'Category, product name, and valid price are required.',
        });
        return;
      }

      const parsedMrp = mrp !== undefined ? parseCoordinate(mrp) : null;
      const parsedStock = typeof stock === 'number' && stock >= 0 ? Math.floor(stock) : 0;

      const product = await prisma.product.create({
        data: {
          shopId: shop.id,
          categoryId: categoryId.trim(),
          name: name.trim(),
          slug: makeProductSlug(name),
          description: description?.trim() || null,
          price: parsedPrice,
          mrp: parsedMrp !== null && parsedMrp > 0 ? parsedMrp : null,
          stock: parsedStock,
          unit: unit?.trim() || 'piece',
          imageUrl: imageUrl?.trim() || null,
          isAvailable: isAvailable ?? true,
        },
        include: {
          category: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Product added successfully.',
        data: { product },
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create product.',
      });
    }
  }
);

// PATCH /api/v1/products/:id (Supplier Update Own Product)
router.patch(
  '/:id',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const productId = String(req.params.id);

      const existing = await prisma.product.findUnique({
        where: { id: productId },
        include: { shop: { select: { ownerId: true } } },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          message: 'Product not found.',
        });
        return;
      }

      if (req.user!.role !== UserRole.ADMIN && existing.shop.ownerId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          message: 'You can only edit products from your own shop.',
        });
        return;
      }

      const {
        categoryId,
        name,
        description,
        price,
        mrp,
        stock,
        unit,
        imageUrl,
        isAvailable,
      } = req.body as {
        categoryId?: string;
        name?: string;
        description?: string;
        price?: number;
        mrp?: number | null;
        stock?: number;
        unit?: string;
        imageUrl?: string | null;
        isAvailable?: boolean;
      };

      const parsedPrice = price !== undefined ? parseCoordinate(price) : undefined;
      const parsedMrp = mrp !== undefined && mrp !== null ? parseCoordinate(mrp) : mrp;

      const updated = await prisma.product.update({
        where: { id: productId },
        data: {
          ...(categoryId?.trim() ? { categoryId: categoryId.trim() } : {}),
          ...(name?.trim() ? { name: name.trim() } : {}),
          ...(description !== undefined ? { description: description?.trim() || null } : {}),
          ...(parsedPrice !== undefined && parsedPrice !== null && parsedPrice > 0
            ? { price: parsedPrice }
            : {}),
          ...(parsedMrp !== undefined ? { mrp: parsedMrp } : {}),
          ...(typeof stock === 'number' && stock >= 0 ? { stock: Math.floor(stock) } : {}),
          ...(unit?.trim() ? { unit: unit.trim() } : {}),
          ...(imageUrl !== undefined ? { imageUrl: imageUrl?.trim() || null } : {}),
          ...(typeof isAvailable === 'boolean' ? { isAvailable } : {}),
        },
        include: {
          category: true,
        },
      });

      res.status(200).json({
        success: true,
        message: 'Product updated successfully.',
        data: { product: updated },
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update product.',
      });
    }
  }
);

// DELETE /api/v1/products/:id (Supplier Delete Own Product)
router.delete(
  '/:id',
  requireAuth,
  requireRole(UserRole.SUPPLIER, UserRole.ADMIN),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const productId = String(req.params.id);

      const existing = await prisma.product.findUnique({
        where: { id: productId },
        include: { shop: { select: { ownerId: true } } },
      });

      if (!existing) {
        res.status(404).json({
          success: false,
          message: 'Product not found.',
        });
        return;
      }

      if (req.user!.role !== UserRole.ADMIN && existing.shop.ownerId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          message: 'You can only delete products from your own shop.',
        });
        return;
      }

      await prisma.product.delete({ where: { id: productId } });

      res.status(200).json({
        success: true,
        message: 'Product deleted successfully.',
      });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete product.',
      });
    }
  }
);

// POST /api/v1/products/:id/reviews (Authenticated User Review)
router.post(
  '/:id/reviews',
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const productId = String(req.params.id);
      const { rating, comment } = req.body as { rating?: number; comment?: string };

      if (typeof rating !== 'number' || rating < 1 || rating > 5) {
        res.status(400).json({
          success: false,
          message: 'Rating must be a number between 1 and 5.',
        });
        return;
      }

      const productExists = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true },
      });

      if (!productExists) {
        res.status(404).json({
          success: false,
          message: 'Product not found.',
        });
        return;
      }

      const review = await prisma.review.upsert({
        where: {
          userId_productId: {
            userId: req.user!.userId,
            productId,
          },
        },
        update: {
          rating: Math.round(rating),
          comment: comment?.trim() || null,
        },
        create: {
          userId: req.user!.userId,
          productId,
          rating: Math.round(rating),
          comment: comment?.trim() || null,
        },
        include: {
          user: { select: { id: true, name: true } },
        },
      });

      res.status(200).json({
        success: true,
        message: 'Review saved successfully.',
        data: { review },
      });
    } catch (error) {
      console.error('Save review error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save review.',
      });
    }
  }
);

export default router;