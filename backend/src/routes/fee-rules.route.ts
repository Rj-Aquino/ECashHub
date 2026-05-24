import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

const router = Router();

// ─── GET /api/fee-rules ───────────────────────────────────────────────────── //

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const rules = await prisma.feeRule.findMany({
      where: { 
        userId: user.id,
        deletedAt: null,
      },
      orderBy: { minAmount: 'asc' },
    });

    return res.status(200).json(rules);
  } catch (err) {
    return next(err);
  }
});

// ─── GET /api/fee-rules/:id ────────────────────────────────────────────────── //

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const rule = await prisma.feeRule.findFirst({
      where: {
        id,
        userId: user.id,
        deletedAt: null,
      },
    });

    if (!rule) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    return res.status(200).json(rule);
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/fee-rules ──────────────────────────────────────────────────── //

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { minAmount, maxAmount, fee } = req.body as {
      minAmount?: number;
      maxAmount?: number | null;
      fee?: number;
    };

    if (minAmount === undefined || fee === undefined) {
      return res.status(400).json({ status: 'fail', message: 'minAmount and fee are required' });
    }

    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const newRule = await prisma.feeRule.create({
      data: {
        userId: user.id,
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

// ─── PUT /api/fee-rules/:id ───────────────────────────────────────────────── //

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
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
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    const updated = await prisma.feeRule.update({
      where: { id },
      data: {
        minAmount,
        maxAmount: maxAmount ?? null,
        fee,
      },
    });

    console.log(`[FeeRules] Updated rule (PUT): ${id}`);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/fee-rules/:id ─────────────────────────────────────────────── //

router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { minAmount, maxAmount, fee } = req.body as {
      minAmount?: number;
      maxAmount?: number | null;
      fee?: number;
    };

    const existing = await prisma.feeRule.findFirst({
      where: { id, deletedAt: null },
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

// ─── DELETE /api/fee-rules/:id (Soft Delete) ─────────────────────────────── //

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const existing = await prisma.feeRule.findFirst({
      where: { id, deletedAt: null },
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

// ─── PATCH /api/fee-rules/:id/restore ────────────────────────────────────── //

router.patch('/:id/restore', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const existing = await prisma.feeRule.findUnique({
      where: { id },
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
