import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// ─── Types ───────────────────────────────────────────────────────────────── //

type TransactionType = 'Cash In' | 'Cash Out';

interface DetailedTransaction {
  id: string;
  name: string;
  type: TransactionType;
  time: string;
  amount: number;
  fee: number;
  hasSms: boolean;
  date: string;
  refNo: string;
}

// ─── Hardcoded in-memory transactions ────────────────────────────────────── //

let transactions: DetailedTransaction[] = [
  {
    id: 'txn-1',
    name: 'Maria Santos',
    type: 'Cash In',
    time: '9:00 AM',
    amount: 500,
    fee: 10,
    hasSms: true,
    date: 'May 20, 2026',
    refNo: 'REF-001',
  },
  {
    id: 'txn-2',
    name: 'Pedro Reyes',
    type: 'Cash Out',
    time: '10:30 AM',
    amount: 1200,
    fee: 20,
    hasSms: true,
    date: 'May 21, 2026',
    refNo: 'REF-002',
  },
  {
    id: 'txn-3',
    name: 'Ana Gonzales',
    type: 'Cash In',
    time: '1:15 PM',
    amount: 300,
    fee: 10,
    hasSms: false,
    date: 'May 22, 2026',
    refNo: 'REF-003',
  },
  {
    id: 'txn-4',
    name: 'Jose Mendoza',
    type: 'Cash Out',
    time: '3:45 PM',
    amount: 800,
    fee: 15,
    hasSms: true,
    date: 'May 23, 2026',
    refNo: 'REF-004',
  },
];

// ─── GET /api/transactions ────────────────────────────────────────────────── //

router.get('/', (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Return latest first
    return res.status(200).json([...transactions].reverse());
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/transactions ───────────────────────────────────────────────── //

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, type, amount, fee, refNo } = req.body as {
      name?: string;
      type?: TransactionType;
      amount?: number;
      fee?: number;
      refNo?: string;
    };

    if (!name || !type || amount === undefined || fee === undefined) {
      return res.status(400).json({ status: 'fail', message: 'name, type, amount, and fee are required' });
    }

    const now = new Date();
    const newTxn: DetailedTransaction = {
      id: `txn-${Math.random().toString(36).substring(2, 9)}`,
      name,
      type,
      amount,
      fee,
      hasSms: true,
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      refNo: refNo ?? `REF-${Date.now()}`,
    };

    transactions.push(newTxn);
    console.log(`[Transactions] Added: ${newTxn.id}`);
    return res.status(201).json(newTxn);
  } catch (err) {
    return next(err);
  }
});

export default router;
