import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AdminRequestStatus, UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthPayload, AuthRequest, requireAuth } from '../middleware/auth.middleware';

const router = Router();

const SUPPORTED_LANGS = new Set(['en', 'hi', 'mr', 'gu', 'ta', 'te']);

const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || 'mitti_mart_dev_secret_change_in_prod';
};

const signToken = (payload: AuthPayload): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
};

function normalizePhone(raw?: string | null): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  if (digits.length === 10) {
    return digits;
  }
  return null;
}

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isMainAdmin: true,
  adminRequestStatus: true,
  adminRequestReason: true,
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

async function ensureMainAdminBootstrap(
  userId: string,
  role: UserRole,
  isMainAdmin: boolean
): Promise<boolean> {
  if (role !== UserRole.ADMIN) return false;
  if (isMainAdmin) return true;

  const existingMainAdmin = await prisma.user.findFirst({
    where: { isMainAdmin: true },
    select: { id: true },
  });

  if (existingMainAdmin) {
    return false;
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      isMainAdmin: true,
      adminRequestStatus: AdminRequestStatus.APPROVED,
    },
  });

  return true;
}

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

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
      res.status(400).json({
        success: false,
        message: 'Name, mobile number, email, and password are required.',
      });
      return;
    }

    const cleanPhone = normalizePhone(phone);
    if (!cleanPhone) {
      res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.',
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

    const duplicateUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { phone: cleanPhone }],
      },
      select: { email: true, phone: true },
    });

    if (duplicateUser) {
      const isEmailMatch = duplicateUser.email === normalizedEmail;
      res.status(409).json({
        success: false,
        message: isEmailMatch
          ? 'An account with this email already exists. Please sign in.'
          : 'An account with this mobile number already exists. Only one account is allowed per mobile number.',
      });
      return;
    }

    const assignedRole: UserRole =
      role === UserRole.SUPPLIER ? UserRole.SUPPLIER : UserRole.CUSTOMER;

    const passwordHash = await bcrypt.hash(password, 10);
    const validLang = preferredLang && SUPPORTED_LANGS.has(preferredLang) ? preferredLang : 'en';

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: cleanPhone,
        passwordHash,
        role: assignedRole,
        preferredLang: validLang,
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
    const { phone, email, identifier, password } = req.body as {
      phone?: string;
      email?: string;
      identifier?: string;
      password?: string;
    };

    const rawInput = (phone || email || identifier || '').trim();

    if (!rawInput || !password) {
      res.status(400).json({
        success: false,
        message: 'Mobile number (or email) and password are required.',
      });
      return;
    }

    const cleanPhone = normalizePhone(rawInput);
    const normalizedEmail = rawInput.includes('@') ? rawInput.toLowerCase() : null;

    if (!cleanPhone && !normalizedEmail) {
      res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number or email address.',
      });
      return;
    }

    const userRecord = await prisma.user.findFirst({
      where: cleanPhone ? { phone: cleanPhone } : { email: normalizedEmail! },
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
        message: cleanPhone
          ? 'No account found with this mobile number.'
          : 'Invalid email or password.',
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
        message: 'Incorrect password. Please try again.',
      });
      return;
    }

    const becameMainAdmin = await ensureMainAdminBootstrap(
      userRecord.id,
      userRecord.role,
      userRecord.isMainAdmin
    );

    const token = signToken({
      userId: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
    });

    const { passwordHash: _ignored, ...safeUser } = userRecord;
    if (becameMainAdmin) {
      safeUser.isMainAdmin = true;
      safeUser.adminRequestStatus = AdminRequestStatus.APPROVED;
    }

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

// POST /api/v1/auth/become-seller
router.post('/become-seller', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, role: true },
    });

    if (!existing) {
      res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
      return;
    }

    const nextRole = existing.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.SUPPLIER;

    const updatedUser = await prisma.user.update({
      where: { id: existing.id },
      data: { role: nextRole },
      select: safeUserSelect,
    });

    const token = signToken({
      userId: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
    });

    res.status(200).json({
      success: true,
      message: 'Your account is now upgraded to Seller. You can set up your shop.',
      data: { token, user: updatedUser },
    });
  } catch (error) {
    console.error('Become seller error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upgrade account to seller.',
    });
  }
});

// POST /api/v1/auth/admin-request
router.post('/admin-request', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, reason } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      reason?: string;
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
    const cleanPhone = phone?.trim() ? normalizePhone(phone) : null;
    if (phone?.trim() && !cleanPhone) {
      res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      if (existing.role === UserRole.ADMIN) {
        res.status(409).json({
          success: false,
          message: 'This account already has Admin access.',
        });
        return;
      }

      if (cleanPhone && cleanPhone !== existing.phone) {
        const phoneTaken = await prisma.user.findFirst({
          where: { phone: cleanPhone, id: { not: existing.id } },
          select: { id: true },
        });
        if (phoneTaken) {
          res.status(409).json({
            success: false,
            message: 'This mobile number is already linked to another account.',
          });
          return;
        }
      }

      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: name.trim(),
          phone: cleanPhone || existing.phone,
          passwordHash,
          adminRequestStatus: AdminRequestStatus.PENDING,
          adminRequestReason: reason?.trim() || 'Requested admin access',
        },
        select: safeUserSelect,
      });

      res.status(200).json({
        success: true,
        message: 'Admin request sent! Waiting for Main Admin approval.',
        data: { user: updated },
      });
      return;
    }

    if (cleanPhone) {
      const phoneTaken = await prisma.user.findFirst({
        where: { phone: cleanPhone },
        select: { id: true },
      });
      if (phoneTaken) {
        res.status(409).json({
          success: false,
          message: 'An account with this mobile number already exists.',
        });
        return;
      }
    }

    const created = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: cleanPhone,
        passwordHash,
        role: UserRole.CUSTOMER,
        adminRequestStatus: AdminRequestStatus.PENDING,
        adminRequestReason: reason?.trim() || 'Requested admin access',
      },
      select: safeUserSelect,
    });

    res.status(201).json({
      success: true,
      message: 'Admin request submitted! Waiting for Main Admin approval.',
      data: { user: created },
    });
  } catch (error) {
    console.error('Admin request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit admin access request.',
    });
  }
});

// GET /api/v1/auth/admin-requests
router.get('/admin-requests', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const actor = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, role: true, isMainAdmin: true },
    });

    if (!actor || actor.role !== UserRole.ADMIN) {
      res.status(403).json({
        success: false,
        message: 'Only Admins can access admin management.',
      });
      return;
    }

    const isMain = await ensureMainAdminBootstrap(actor.id, actor.role, actor.isMainAdmin);

    if (!isMain) {
      res.status(403).json({
        success: false,
        message: 'Only Main Admin can view or manage admin requests.',
      });
      return;
    }

    const [pendingRequests, admins] = await Promise.all([
      prisma.user.findMany({
        where: { adminRequestStatus: AdminRequestStatus.PENDING },
        orderBy: { createdAt: 'desc' },
        select: safeUserSelect,
      }),
      prisma.user.findMany({
        where: { role: UserRole.ADMIN },
        orderBy: [{ isMainAdmin: 'desc' }, { createdAt: 'asc' }],
        select: safeUserSelect,
      }),
    ]);

    res.status(200).json({
      success: true,
      data: { pendingRequests, admins },
    });
  } catch (error) {
    console.error('Fetch admin requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load admin requests.',
    });
  }
});

// POST /api/v1/auth/admin-grant
router.post('/admin-grant', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const actor = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, role: true, isMainAdmin: true },
    });

    if (!actor || actor.role !== UserRole.ADMIN) {
      res.status(403).json({
        success: false,
        message: 'Only Main Admin can grant admin access.',
      });
      return;
    }

    const isMain = await ensureMainAdminBootstrap(actor.id, actor.role, actor.isMainAdmin);
    if (!isMain) {
      res.status(403).json({
        success: false,
        message: 'Only Main Admin can grant admin access.',
      });
      return;
    }

    const { email } = req.body as { email?: string };
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
      res.status(400).json({
        success: false,
        message: 'Please enter the registered user email address.',
      });
      return;
    }

    const target = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!target) {
      res.status(404).json({
        success: false,
        message: 'No registered user found with this email.',
      });
      return;
    }

    if (target.role === UserRole.ADMIN) {
      res.status(409).json({
        success: false,
        message: `${target.name} is already an Admin.`,
      });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: target.id },
      data: {
        role: UserRole.ADMIN,
        adminRequestStatus: AdminRequestStatus.APPROVED,
      },
      select: safeUserSelect,
    });

    res.status(200).json({
      success: true,
      message: `${updated.name} has been granted Admin access.`,
      data: { user: updated },
    });
  } catch (error) {
    console.error('Grant admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to grant admin access.',
    });
  }
});

// PATCH /api/v1/auth/admin-requests/:userId
router.patch(
  '/admin-requests/:userId',
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const actor = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: { id: true, role: true, isMainAdmin: true },
      });

      if (!actor || actor.role !== UserRole.ADMIN) {
        res.status(403).json({
          success: false,
          message: 'Only Main Admin can approve, reject, or revoke admin access.',
        });
        return;
      }

      const isMain = await ensureMainAdminBootstrap(actor.id, actor.role, actor.isMainAdmin);
      if (!isMain) {
        res.status(403).json({
          success: false,
          message: 'Only Main Admin can approve, reject, or revoke admin access.',
        });
        return;
      }

      const { action } = req.body as { action?: 'APPROVE' | 'REJECT' | 'REVOKE' };
      const targetUserId = String(req.params.userId);

      if (targetUserId === actor.id) {
        res.status(400).json({
          success: false,
          message: 'Main Admin cannot modify their own main admin status here.',
        });
        return;
      }

      const target = await prisma.user.findUnique({
        where: { id: targetUserId },
      });

      if (!target) {
        res.status(404).json({
          success: false,
          message: 'User not found.',
        });
        return;
      }

      if (action === 'APPROVE') {
        const updated = await prisma.user.update({
          where: { id: targetUserId },
          data: {
            role: UserRole.ADMIN,
            adminRequestStatus: AdminRequestStatus.APPROVED,
          },
          select: safeUserSelect,
        });
        res.status(200).json({
          success: true,
          message: `${updated.name} approved as Admin.`,
          data: { user: updated },
        });
        return;
      }

      if (action === 'REJECT') {
        const updated = await prisma.user.update({
          where: { id: targetUserId },
          data: {
            role: UserRole.CUSTOMER,
            adminRequestStatus: AdminRequestStatus.REJECTED,
          },
          select: safeUserSelect,
        });
        res.status(200).json({
          success: true,
          message: `Admin request from ${updated.name} rejected.`,
          data: { user: updated },
        });
        return;
      }

      if (action === 'REVOKE') {
        if (target.isMainAdmin) {
          res.status(400).json({
            success: false,
            message: 'Main Admin access cannot be revoked.',
          });
          return;
        }
        const updated = await prisma.user.update({
          where: { id: targetUserId },
          data: {
            role: UserRole.CUSTOMER,
            adminRequestStatus: AdminRequestStatus.NONE,
          },
          select: safeUserSelect,
        });
        res.status(200).json({
          success: true,
          message: `Admin access revoked for ${updated.name}.`,
          data: { user: updated },
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: 'Invalid action. Use APPROVE, REJECT, or REVOKE.',
      });
    } catch (error) {
      console.error('Update admin request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update admin request.',
      });
    }
  }
);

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

    const becameMainAdmin = await ensureMainAdminBootstrap(
      user.id,
      user.role,
      user.isMainAdmin
    );

    if (becameMainAdmin) {
      user.isMainAdmin = true;
      user.adminRequestStatus = AdminRequestStatus.APPROVED;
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

    let cleanPhone: string | null | undefined = undefined;
    if (phone !== undefined) {
      if (phone.trim()) {
        cleanPhone = normalizePhone(phone);
        if (!cleanPhone) {
          res.status(400).json({
            success: false,
            message: 'Please enter a valid 10-digit mobile number.',
          });
          return;
        }
        const phoneTaken = await prisma.user.findFirst({
          where: { phone: cleanPhone, id: { not: req.user!.userId } },
          select: { id: true },
        });
        if (phoneTaken) {
          res.status(409).json({
            success: false,
            message: 'This mobile number is already registered with another account.',
          });
          return;
        }
      } else {
        cleanPhone = null;
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        ...(name?.trim() ? { name: name.trim() } : {}),
        ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
        ...(preferredLang && SUPPORTED_LANGS.has(preferredLang) ? { preferredLang } : {}),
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