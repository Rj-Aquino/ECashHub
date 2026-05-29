import { Router, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

async function buildProfileResponse(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const transactionsCount = await prisma.transaction.count({
    where: { userId: user.id, deletedAt: null },
  });

  const profitSum = await prisma.transaction.aggregate({
    where: { userId: user.id, deletedAt: null },
    _sum: { fee: true },
  });

  return {
    name: user.fullName,
    plan: user.plan,
    totalProfit: profitSum._sum.fee ?? 0,
    transactions: transactionsCount,
    memberSince: user.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    storeName: user.storeName,
    smsPermission: user.smsPermission,
  };
}

router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await buildProfileResponse(req.user!.id);
    if (!profile) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
});

router.patch('/permission', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { smsPermission } = req.body as { smsPermission?: string };

    if (!smsPermission || !['GRANTED', 'DENIED'].includes(smsPermission)) {
      return res.status(400).json({ status: 'fail', message: 'smsPermission must be GRANTED or DENIED' });
    }

    await prisma.user.update({
      where: { id: req.user!.id },
      data: { smsPermission },
    });

    const profile = await buildProfileResponse(req.user!.id);
    console.log(`[Profile] SMS permission updated to: ${smsPermission}`);
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
});

router.put('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { fullName, storeName } = req.body as { fullName?: string; storeName?: string };

    const updateData: any = {};
    if (fullName !== undefined) updateData.fullName = fullName;
    if (storeName !== undefined) updateData.storeName = storeName;

    await prisma.user.update({
      where: { id: req.user!.id },
      data: updateData,
    });

    const profile = await buildProfileResponse(req.user!.id);
    console.log(`[Profile] Profile updated for user: ${req.user!.id}`);
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
});

export default router;