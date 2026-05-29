import { Router, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/prisma';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

type DbTransaction = Prisma.TransactionGetPayload<Record<string, never>>;

const router = Router();

interface Transaction {
  id: string;
  name: string;
  type: 'Cash In' | 'Cash Out';
  createdAt: string;
  amount: number;
  fee: number;
  hasSms: boolean;
}

interface HomeData {
  userName: string;
  todayProfit: number;
  cashIn: number;
  cashOut: number;
  transactionCount: number;
  weekStats: {
    fees: number;
    transactions: number;
    avgPerDay: number;
  };
  dailyProfits: number[];
  recentTransactions: Transaction[];
}

router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weekTransactions = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        date: { gte: sevenDaysAgo },
        deletedAt: null,
      },
    });

    const todayTransactions = weekTransactions.filter((t: DbTransaction) => {
      const tDate = new Date(t.date);
      return tDate >= todayStart && tDate <= todayEnd;
    });

    const todayProfit = todayTransactions.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
    const cashIn = todayTransactions.filter((t: DbTransaction) => t.type === 'CASH_IN').reduce((acc: number, t: DbTransaction) => acc + t.amount, 0);
    const cashOut = todayTransactions.filter((t: DbTransaction) => t.type === 'CASH_OUT').reduce((acc: number, t: DbTransaction) => acc + t.amount, 0);
    const transactionCount = todayTransactions.length;

    const weekFees = weekTransactions.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
    const weekStats = {
      fees: weekFees,
      transactions: weekTransactions.length,
      avgPerDay: weekFees / 7,
    };

    const dailyProfits = Array.from({ length: 7 }).map((_, idx) => {
      const daysAgo = 6 - idx;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - daysAgo);

      const dayTxns = weekTransactions.filter((t: DbTransaction) => {
        const tDate = new Date(t.date);
        return (
          tDate.getFullYear() === targetDate.getFullYear() &&
          tDate.getMonth() === targetDate.getMonth() &&
          tDate.getDate() === targetDate.getDate()
        );
      });

      return dayTxns.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
    });

    const recentDbTxns = await prisma.transaction.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { date: 'desc' },
      take: 4,
    });

    const recentTransactions: Transaction[] = recentDbTxns.map((t: DbTransaction) => ({
      id: t.id,
      name: t.name,
      type: t.type === 'CASH_IN' ? 'Cash In' : 'Cash Out',
      createdAt: t.date.toISOString(),
      amount: t.amount,
      fee: t.fee,
      hasSms: t.hasSms,
    }));

    const firstName = user.fullName.split(' ')[0];

    const homeData: HomeData = {
      userName: firstName,
      todayProfit,
      cashIn,
      cashOut,
      transactionCount,
      weekStats,
      dailyProfits,
      recentTransactions,
    };

    return res.status(200).json(homeData);
  } catch (err) {
    return next(err);
  }
});

export default router;