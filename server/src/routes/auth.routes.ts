import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthPayload, AuthRequest, requireAuth } from '../middleware/auth.middleware';

const router = Router();

const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || 'mitti_mart_dev_secret_change_in_prod';
};

const signToken = (payload: AuthPayload): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
};

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  preferredLang: true,
  address: true,
  latitude: true,
  longitude: true,
  isActive: true,
  createdAt: true,
  shop: {
    select: {
      id: true,
      name: true,
      slug: true,
      isVerified: true,
      isActive: true,
    },
  },
};

// POST /api/v1/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      preferredLang,
      address,
      latitude,
      longitude,
    } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      role?: string;
      preferredLang?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
    };

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
      return;
    }

    // Only allow CUSTOMER or SUPPLIER self-registration
    const assignedRole: UserRole =
      role === UserRole.SUPPLIER ? UserRole.SUPPLIER : UserRole.CUSTOMER;

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        passwordHash,
        role: assignedRole,
        preferredLang: preferredLang === 'hi' ? 'hi' : 'en',
        address: address?.trim() || null,
        latitude: typeof latitude === 'number' ? latitude : null,
        longitude: typeof longitude === 'number' ? longitude : null,
      },
      select: safeUserSelect,
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { token, user },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create account. Please try again.',
    });
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email?.trim() || !password) {
      res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const userRecord = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            isVerified: true,
            isActive: true,
          },
        },
      },
    });

    if (!userRecord) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    if (!userRecord.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.',
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    const token = signToken({
      userId: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
    });

    const { passwordHash: _ignored, ...safeUser } = userRecord;

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { token, user: safeUser },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log in. Please try again.',
    });
  }
});

// GET /api/v1/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: safeUserSelect,
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Fetch current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load profile.',
    });
  }
});

// PATCH /api/v1/auth/profile
router.patch('/profile', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, preferredLang, address, latitude, longitude } = req.body as {
      name?: string;
      phone?: string;
      preferredLang?: string;
      address?: string;
      latitude?: number | null;
      longitude?: number | null;
    };

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        ...(name?.trim() ? { name: name.trim() } : {}),
        ...(phone !== undefined ? { phone: phone?.trim() || null } : {}),
        ...(preferredLang === 'en' || preferredLang === 'hi' ? { preferredLang } : {}),
        ...(address !== undefined ? { address: address?.trim() || null } : {}),
        ...(latitude !== undefined ? { latitude } : {}),
        ...(longitude !== undefined ? { longitude } : {}),
      },
      select: safeUserSelect,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: updatedUser },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
    });
  }
});

export default router;