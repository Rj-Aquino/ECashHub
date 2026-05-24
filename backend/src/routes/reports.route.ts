import { Router, Request, Response, NextFunction } from 'express';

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

// ─── Hardcoded report summaries per timeframe ─────────────────────────────── //

const reportSummaries: Record<Timeframe, ReportSummary> = {
  DAILY: {
    profit: 485,
    transactions: 38,
    cashIn: 12400,
    cashOut: 9800,
  },
  WEEKLY: {
    profit: 3200,
    transactions: 210,
    cashIn: 85000,
    cashOut: 67000,
  },
  MONTHLY: {
    profit: 14500,
    transactions: 890,
    cashIn: 380000,
    cashOut: 310000,
  },
};

// ─── Hardcoded fee breakdown data ─────────────────────────────────────────── //

const mockColors = ['#10B981', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6'];

const feeBreakdownList: FeeBreakdown[] = Array.from({ length: 15 }).map((_, i) => {
  let minAmount = 1;
  let maxAmount: number | null = 100;
  let range = '₱ 1 - ₱100';

  if (i >= 5 && i < 10) {
    minAmount = 101;
    maxAmount = 500;
    range = '₱ 101 - ₱500';
  } else if (i >= 10) {
    minAmount = 501;
    maxAmount = null;
    range = '₱ 500+';
  }

  return {
    id: `fb-${i}`,
    range,
    minAmount,
    maxAmount,
    count: 10 + i * 3,
    feeCollected: (10 + i * 3) * (i % 2 === 0 ? 5 : 10),
    percentage: Number((100 / 15).toFixed(1)),
    color: mockColors[i % mockColors.length],
  };
});

// ─── GET /api/reports?timeframe=DAILY|WEEKLY|MONTHLY ─────────────────────── //

router.get('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const timeframe = (req.query.timeframe as string)?.toUpperCase() as Timeframe;

    if (!timeframe || !['DAILY', 'WEEKLY', 'MONTHLY'].includes(timeframe)) {
      return res.status(400).json({
        status: 'fail',
        message: 'timeframe query param must be DAILY, WEEKLY, or MONTHLY',
      });
    }

    return res.status(200).json({
      summary: reportSummaries[timeframe],
      breakdownData: feeBreakdownList,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
