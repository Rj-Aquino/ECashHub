import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

const router = Router();

// ─── GET /api/profile ─────────────────────────────────────────────────────── //

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findFirst({
      where: { deletedAt: null },
    });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    // Calculate dynamic stats
    const transactionsCount = await prisma.transaction.count({
      where: { userId: user.id, deletedAt: null },
    });

    const profitSum = await prisma.transaction.aggregate({
      where: { userId: user.id, deletedAt: null },
      _sum: { fee: true },
    });

    return res.status(200).json({
      name: user.fullName,
      plan: user.plan,
      totalProfit: profitSum._sum.fee ?? 0,
      transactions: transactionsCount,
      memberSince: user.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      storeName: user.storeName,
      smsPermission: user.smsPermission,
    });
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/profile/permission ───────────────────────────────────────── //

router.patch('/permission', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { smsPermission } = req.body as { smsPermission?: string };

    if (!smsPermission || !['GRANTED', 'DENIED'].includes(smsPermission)) {
      return res.status(400).json({ status: 'fail', message: 'smsPermission must be GRANTED or DENIED' });
    }

    const user = await prisma.user.findFirst({
      where: { deletedAt: null },
    });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { smsPermission },
    });

    // Recalculate stats for response
    const transactionsCount = await prisma.transaction.count({
      where: { userId: updatedUser.id, deletedAt: null },
    });

    const profitSum = await prisma.transaction.aggregate({
      where: { userId: updatedUser.id, deletedAt: null },
      _sum: { fee: true },
    });

    console.log(`[Profile] SMS permission updated to: ${smsPermission}`);
    return res.status(200).json({
      name: updatedUser.fullName,
      plan: updatedUser.plan,
      totalProfit: profitSum._sum.fee ?? 0,
      transactions: transactionsCount,
      memberSince: updatedUser.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      storeName: updatedUser.storeName,
      smsPermission: updatedUser.smsPermission as any,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
