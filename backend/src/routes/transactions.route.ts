import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSms } from '../services/vonage.service';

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

// Helper to format database Transaction to DetailedTransaction
function formatDbTxn(txn: {
  id: string;
  name: string;
  type: 'CASH_IN' | 'CASH_OUT';
  amount: number;
  fee: number;
  hasSms: boolean;
  date: Date;
  refNo: string;
}): DetailedTransaction {
  const dateObj = new Date(txn.date);
  const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  return {
    id: txn.id,
    name: txn.name,
    type: txn.type === 'CASH_IN' ? 'Cash In' : 'Cash Out',
    time: timeStr,
    amount: txn.amount,
    fee: txn.fee,
    hasSms: txn.hasSms,
    date: dateStr,
    refNo: txn.refNo,
  };
}

// ─── GET /api/transactions ────────────────────────────────────────────────── //

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const txns = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        deletedAt: null,
      },
      orderBy: { date: 'desc' },
    });

    return res.status(200).json(txns.map(formatDbTxn));
  } catch (err) {
    return next(err);
  }
});

// ─── GET /api/transactions/:id ────────────────────────────────────────────── //

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const txn = await prisma.transaction.findFirst({
      where: {
        id,
        userId: user.id,
        deletedAt: null,
      },
    });

    if (!txn) {
      return res.status(404).json({ status: 'fail', message: 'Transaction not found' });
    }

    return res.status(200).json(formatDbTxn(txn));
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/transactions ───────────────────────────────────────────────── //

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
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

    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const newTxn = await prisma.transaction.create({
      data: {
        userId: user.id,
        name,
        type: type === 'Cash In' ? 'CASH_IN' : 'CASH_OUT',
        amount,
        fee,
        hasSms: true,
        refNo: refNo ?? `REF-${Date.now()}`,
        date: new Date(),
      },
    });

    console.log(`[Transactions] Added: ${newTxn.id}`);

    // Send SMS notification if user has granted permission
    let smsSent = false;
    if (user.smsPermission === 'GRANTED') {
      const typeStr = type === 'Cash In' ? 'Cash-In' : 'Cash-Out';
      const msg = `ECashHub: ${typeStr} of PHP ${amount.toFixed(2)} to ${name} successful. Ref No: ${newTxn.refNo}.`;
      smsSent = await sendSms(user.mobileNumber, msg);
    }

    const responseData = formatDbTxn(newTxn);
    return res.status(201).json({
      ...responseData,
      smsSent,
    });
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/transactions/:id ──────────────────────────────────────────── //

router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, type, amount, fee, hasSms, refNo } = req.body as {
      name?: string;
      type?: TransactionType;
      amount?: number;
      fee?: number;
      hasSms?: boolean;
      refNo?: string;
    };

    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const txn = await prisma.transaction.findFirst({
      where: {
        id,
        userId: user.id,
        deletedAt: null,
      },
    });

    if (!txn) {
      return res.status(404).json({ status: 'fail', message: 'Transaction not found' });
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(type !== undefined && { type: type === 'Cash In' ? 'CASH_IN' : 'CASH_OUT' }),
        ...(amount !== undefined && { amount }),
        ...(fee !== undefined && { fee }),
        ...(hasSms !== undefined && { hasSms }),
        ...(refNo !== undefined && { refNo }),
      },
    });

    return res.status(200).json(formatDbTxn(updated));
  } catch (err) {
    return next(err);
  }
});

// ─── DELETE /api/transactions/:id (Soft Delete) ───────────────────────────── //

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const txn = await prisma.transaction.findFirst({
      where: {
        id,
        userId: user.id,
        deletedAt: null,
      },
    });

    if (!txn) {
      return res.status(404).json({ status: 'fail', message: 'Transaction not found or already deleted' });
    }

    await prisma.transaction.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return res.status(200).json({ status: 'success', message: 'Transaction soft-deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/transactions/:id/restore ──────────────────────────────────── //

router.patch('/:id/restore', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    const txn = await prisma.transaction.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!txn) {
      return res.status(404).json({ status: 'fail', message: 'Transaction not found' });
    }

    if (txn.deletedAt === null) {
      return res.status(400).json({ status: 'fail', message: 'Transaction is not deleted' });
    }

    const restored = await prisma.transaction.update({
      where: { id },
      data: { deletedAt: null },
    });

    return res.status(200).json(formatDbTxn(restored));
  } catch (err) {
    return next(err);
  }
});

export default router;
