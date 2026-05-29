import { Router, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const rules = await prisma.feeRule.findMany({
      where: { userId: req.user!.id, deletedAt: null },
      orderBy: { minAmount: 'asc' },
    });
    return res.status(200).json(rules);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const rule = await prisma.feeRule.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
    });
    if (!rule) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }
    return res.status(200).json(rule);
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { minAmount, maxAmount, fee } = req.body as {
      minAmount?: number;
      maxAmount?: number | null;
      fee?: number;
    };

    if (minAmount === undefined || fee === undefined) {
      return res.status(400).json({ status: 'fail', message: 'minAmount and fee are required' });
    }

    const newRule = await prisma.feeRule.create({
      data: {
        userId: req.user!.id,
        minAmount,
        maxAmount: maxAmount ?? null,
        fee,
      },
    });

    console.log(`[FeeRules] Added rule: ${newRule.id}`);
    return res.status(201).json(newRule);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { minAmount, maxAmount, fee } = req.body as {
      minAmount?: number;
      maxAmount?: number | null;
      fee?: number;
    };

    if (minAmount === undefined || fee === undefined) {
      return res.status(400).json({ status: 'fail', message: 'minAmount and fee are required' });
    }

    const existing = await prisma.feeRule.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
    });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    const updated = await prisma.feeRule.update({
      where: { id },
      data: { minAmount, maxAmount: maxAmount ?? null, fee },
    });

    console.log(`[FeeRules] Updated rule (PUT): ${id}`);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { minAmount, maxAmount, fee } = req.body as {
      minAmount?: number;
      maxAmount?: number | null;
      fee?: number;
    };

    const existing = await prisma.feeRule.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
    });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    const updated = await prisma.feeRule.update({
      where: { id },
      data: {
        ...(minAmount !== undefined && { minAmount }),
        ...(maxAmount !== undefined && { maxAmount }),
        ...(fee !== undefined && { fee }),
      },
    });

    console.log(`[FeeRules] Updated rule (PATCH): ${id}`);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const existing = await prisma.feeRule.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
    });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found or already deleted' });
    }

    await prisma.feeRule.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    console.log(`[FeeRules] Soft-deleted rule: ${id}`);
    return res.status(200).json({ success: true, message: 'Fee rule soft-deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/restore', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const existing = await prisma.feeRule.findFirst({
      where: { id, userId: req.user!.id },
    });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }
    if (existing.deletedAt === null) {
      return res.status(400).json({ status: 'fail', message: 'Fee rule is not soft-deleted' });
    }

    const restored = await prisma.feeRule.update({
      where: { id },
      data: { deletedAt: null },
    });

    console.log(`[FeeRules] Restored rule: ${id}`);
    return res.status(200).json(restored);
  } catch (err) {
    return next(err);
  }
});

export default router;