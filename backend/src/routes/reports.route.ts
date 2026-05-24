import { Router, Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/prisma';

type DbTransaction = Prisma.TransactionGetPayload<Record<string, never>>;
type DbFeeRule = Prisma.FeeRuleGetPayload<Record<string, never>>;

const router = Router();

// ─── Types ───────────────────────────────────────────────────────────────── //

type Timeframe = 'DAILY' | 'WEEKLY' | 'MONTHLY';

interface ReportSummary {
  profit: number;
  transactions: number;
  cashIn: number;
  cashOut: number;
}

interface FeeBreakdown {
  id: string;
  range: string;
  minAmount: number;
  maxAmount: number | null;
  count: number;
  feeCollected: number;
  percentage: number;
  color: string;
}

// ─── GET /api/reports?timeframe=DAILY|WEEKLY|MONTHLY ─────────────────────── //

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const timeframe = (req.query.timeframe as string)?.toUpperCase() as Timeframe;

    if (!timeframe || !['DAILY', 'WEEKLY', 'MONTHLY'].includes(timeframe)) {
      return res.status(400).json({
        status: 'fail',
        message: 'timeframe query param must be DAILY, WEEKLY, or MONTHLY',
      });
    }

    const user = await prisma.user.findFirst({
      where: { deletedAt: null },
    });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const now = new Date();
    const startDate = new Date();

    if (timeframe === 'DAILY') {
      startDate.setHours(0, 0, 0, 0);
    } else if (timeframe === 'WEEKLY') {
      startDate.setDate(now.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
    } else if (timeframe === 'MONTHLY') {
      startDate.setDate(now.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);
    }

    // Fetch transactions in scope
    const txns = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        date: {
          gte: startDate,
        },
        deletedAt: null,
      },
    });

    const profit = txns.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
    const transactionsCount = txns.length;
    const cashIn = txns.filter((t: DbTransaction) => t.type === 'CASH_IN').reduce((acc: number, t: DbTransaction) => acc + t.amount, 0);
    const cashOut = txns.filter((t: DbTransaction) => t.type === 'CASH_OUT').reduce((acc: number, t: DbTransaction) => acc + t.amount, 0);

    const summary: ReportSummary = {
      profit,
      transactions: transactionsCount,
      cashIn,
      cashOut,
    };

    // Fetch user's fee rules to build breakdown
    const rules = await prisma.feeRule.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { minAmount: 'asc' },
    });

    const totalFeesCollected = txns.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
    const mockColors = ['#10B981', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6'];

    const breakdownData: FeeBreakdown[] = rules.map((rule: DbFeeRule, index: number) => {
      const matchingTxns = txns.filter((t: DbTransaction) => {
        const amt = t.amount;
        if (rule.maxAmount === null) {
          return amt >= rule.minAmount;
        }
        return amt >= rule.minAmount && amt <= (rule.maxAmount as number);
      });

      const feeCollected = matchingTxns.reduce((acc: number, t: DbTransaction) => acc + t.fee, 0);
      const count = matchingTxns.length;
      const percentage = totalFeesCollected > 0
        ? Number(((feeCollected / totalFeesCollected) * 100).toFixed(1))
        : 0;

      const range = rule.maxAmount === null
        ? `₱ ${rule.minAmount}+`
        : `₱ ${rule.minAmount} - ₱${rule.maxAmount}`;

      return {
        id: rule.id,
        range,
        minAmount: rule.minAmount,
        maxAmount: rule.maxAmount,
        count,
        feeCollected,
        percentage,
        color: mockColors[index % mockColors.length],
      };
    });

    return res.status(200).json({
      summary,
      breakdownData,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
