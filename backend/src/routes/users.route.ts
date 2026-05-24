import { Router, Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/prisma';
import { hashPassword } from '../utils/hash';

//type DbUser = Prisma.UserGetPayload<Record<string, never>>;

const router = Router();

// Helper to normalize phone number to E.164 PH format: +639XXXXXXXXX
function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 0) return '+63';

  let localPart = digits;
  if (digits.startsWith('63')) {
    localPart = digits.slice(2);
  } else if (digits.startsWith('0')) {
    localPart = digits.slice(1);
  }

  // Clamp to max 10 digits (PH mobile local part)
  localPart = localPart.slice(0, 10);
  return `+63${localPart}`;
}

// ─── GET /api/users ───────────────────────────────────────────────────────── //
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json(users);
  } catch (err) {
    return next(err);
  }
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────── //
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/users ──────────────────────────────────────────────────────── //
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      fullName,
      mobileNumber,
      password,
      role,
      accountStatus,
      storeName,
      plan,
      smsPermission,
    } = req.body as {
      fullName?: string;
      mobileNumber?: string;
      password?: string;
      role?: 'ADMIN' | 'STORE_OWNER';
      accountStatus?: 'ACTIVE' | 'LOCKED' | 'DISABLED';
      storeName?: string;
      plan?: string;
      smsPermission?: string;
    };

    if (!fullName || !mobileNumber || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'fullName, mobileNumber, and password are required',
      });
    }

    const normalizedMobile = normalizePhone(mobileNumber);

    // Check unique constraints
    const existingMobile = await prisma.user.findFirst({
      where: { mobileNumber: normalizedMobile, deletedAt: null },
    });
    if (existingMobile) {
      return res.status(400).json({
        status: 'fail',
        message: 'Mobile number is already registered',
      });
    }

    const newUser = await prisma.user.create({
      data: {
        fullName,
        mobileNumber: normalizedMobile,
        passwordHash: hashPassword(password),
        role: role || 'STORE_OWNER',
        accountStatus: accountStatus || 'ACTIVE',
        storeName: storeName || "John's E-Cash Hub",
        plan: plan || 'Standard',
        smsPermission: smsPermission || 'GRANTED',
      },
    });

    return res.status(201).json(newUser);
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/users/:id ─────────────────────────────────────────────────── //
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      mobileNumber,
      // email field removed
      password,
      role,
      accountStatus,
      storeName,
      plan,
      smsPermission,
    } = req.body as {
      fullName?: string;
      mobileNumber?: string;
      // email?: string; // removed
      password?: string;
      role?: 'ADMIN' | 'STORE_OWNER';
      accountStatus?: 'ACTIVE' | 'LOCKED' | 'DISABLED';
      storeName?: string;
      plan?: string;
      smsPermission?: string;
    };

    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const updateData: Prisma.UserUpdateInput = {};

    if (fullName !== undefined) updateData.fullName = fullName;
    if (password !== undefined) updateData.passwordHash = hashPassword(password);
    if (role !== undefined) updateData.role = role;
    if (accountStatus !== undefined) updateData.accountStatus = accountStatus;
    if (storeName !== undefined) updateData.storeName = storeName;
    if (plan !== undefined) updateData.plan = plan;
    if (smsPermission !== undefined) updateData.smsPermission = smsPermission;
    // Email field removed; no action needed

    if (mobileNumber !== undefined) {
      const normalizedMobile = normalizePhone(mobileNumber);
      if (normalizedMobile !== user.mobileNumber) {
        const existing = await prisma.user.findFirst({
          where: { mobileNumber: normalizedMobile, deletedAt: null },
        });
        if (existing) {
          return res.status(400).json({
            status: 'fail',
            message: 'Mobile number is already registered',
          });
        }
        updateData.mobileNumber = normalizedMobile;
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json(updatedUser);
  } catch (err) {
    return next(err);
  }
});

// ─── DELETE /api/users/:id (Soft Delete) ──────────────────────────────────── //
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found or already deleted' });
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return res.status(200).json({
      status: 'success',
      message: 'User successfully soft-deleted',
    });
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/users/:id/restore ────────────────────────────────────────── //
router.patch('/:id/restore', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    if (user.deletedAt === null) {
      return res.status(400).json({ status: 'fail', message: 'User is not soft-deleted' });
    }

    const restoredUser = await prisma.user.update({
      where: { id },
      data: { deletedAt: null },
    });

    return res.status(200).json(restoredUser);
  } catch (err) {
    return next(err);
  }
});

export default router;
