import { Router, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSms } from '../services/vonage.service';
import { authenticate, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

type TransactionType = 'Cash In' | 'Cash Out';

export interface DetailedTransaction {
  id: string;
  name: string;
  type: TransactionType;
  amount: number;
  fee: number;
  hasSms: boolean;
  refNo: string;
  createdAt: string;
}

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
  return {
    id: txn.id,
    name: txn.name,
    type: txn.type === 'CASH_IN' ? 'Cash In' : 'Cash Out',
    amount: txn.amount,
    fee: txn.fee,
    hasSms: txn.hasSms,
    refNo: txn.refNo,
    createdAt: txn.date.toISOString(),
  };
}

router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const txns = await prisma.transaction.findMany({
      where: { userId: req.user!.id, deletedAt: null },
      orderBy: { date: 'desc' },
    });
    return res.status(200).json(txns.map(formatDbTxn));
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const txn = await prisma.transaction.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
    });
    if (!txn) {
      return res.status(404).json({ status: 'fail', message: 'Transaction not found' });
    }
    return res.status(200).json(formatDbTxn(txn));
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, type, amount, refNo, sms_timestamp } = req.body as {
      name?: string;
      type?: TransactionType;
      amount?: number;
      refNo?: string;
      sms_timestamp?: string;
    };

    if (!name || !type || amount === undefined) {
      return res.status(400).json({ status: 'fail', message: 'name, type, and amount are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      return res.status(404).json({ status: 'fail', message: 'User not found' });
    }

    // ── Calculate fee from user's fee rules ──────────────────────────────
    const rules = await prisma.feeRule.findMany({
      where: { userId: req.user!.id, deletedAt: null },
      orderBy: { minAmount: 'asc' },
    });

    const matchingRule = rules.find((rule) => {
      if (rule.maxAmount === null) return amount >= rule.minAmount;
      return amount >= rule.minAmount && amount <= rule.maxAmount;
    });

    if (!matchingRule) {
      return res.status(400).json({
        status: 'fail',
        message: `No fee rule found for amount ₱${amount}. Please set up a fee rule that covers this amount.`,
      });
    }

    const fee = matchingRule.fee;
    // ─────────────────────────────────────────────────────────────────────

    const newTxn = await prisma.transaction.create({
      data: {
        userId: user.id,
        name,
        type: type === 'Cash In' ? 'CASH_IN' : 'CASH_OUT',
        amount,
        fee,
        hasSms: true,
        refNo: refNo ?? `REF-${Date.now()}`,
        date: sms_timestamp ? new Date(sms_timestamp) : new Date(),
      },
    });

    console.log(`[Transactions] Added: ${newTxn.id} | Amount: ${amount} | Fee: ${fee}`);

    let smsSent = false;
    if (user.smsPermission === 'GRANTED') {
      const typeStr = type === 'Cash In' ? 'Cash-In' : 'Cash-Out';
      const msg = `ECashHub: ${typeStr} of PHP ${amount.toFixed(2)} to ${name} successful. Ref No: ${newTxn.refNo}.`;
      smsSent = await sendSms(user.mobileNumber, msg);
    }

    return res.status(201).json({ ...formatDbTxn(newTxn), smsSent });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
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

    const txn = await prisma.transaction.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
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

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const txn = await prisma.transaction.findFirst({
      where: { id, userId: req.user!.id, deletedAt: null },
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

router.patch('/:id/restore', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const txn = await prisma.transaction.findFirst({
      where: { id, userId: req.user!.id },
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