import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// ─── Types ───────────────────────────────────────────────────────────────── //

interface Transaction {
  id: string;
  name: string;
  type: 'Cash In' | 'Cash Out';
  time: string;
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
  dailyProfits: number[]; // M, T, W, TH, F, S, S
  recentTransactions: Transaction[];
}

// ─── GET /api/home ────────────────────────────────────────────────────────── //

router.get('/', (_req: Request, res: Response, next: NextFunction) => {
  try {
    const todayProfit = 485;
    const cashIn = 12400;
    const cashOut = 9800;
    const transactionCount = 38;

    const weekStats = {
      fees: todayProfit * 5.2,
      transactions: transactionCount * 4,
      avgPerDay: (todayProfit * 5.2) / 7,
    };

    const recentTransactions: Transaction[] = [
      { id: 'txn-4', name: 'Jose Mendoza',  type: 'Cash Out', time: '3:45 PM', amount: 800,  fee: 15, hasSms: true  },
      { id: 'txn-3', name: 'Ana Gonzales',  type: 'Cash In',  time: '1:15 PM', amount: 300,  fee: 10, hasSms: false },
      { id: 'txn-2', name: 'Pedro Reyes',   type: 'Cash Out', time: '10:30 AM', amount: 1200, fee: 20, hasSms: true  },
      { id: 'txn-1', name: 'Maria Santos',  type: 'Cash In',  time: '9:00 AM', amount: 500,  fee: 10, hasSms: true  },
    ];

    const homeData: HomeData = {
      userName: 'John',
      todayProfit,
      cashIn,
      cashOut,
      transactionCount,
      weekStats,
      dailyProfits: [800, 1200, 600, 1800, 400, 200, todayProfit],
      recentTransactions,
    };

    return res.status(200).json(homeData);
  } catch (err) {
    return next(err);
  }
});

export default router;
