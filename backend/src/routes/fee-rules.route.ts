import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// ─── Hardcoded in-memory fee rules ───────────────────────────────────────── //

interface FeeRule {
  id: string;
  minAmount: number;
  maxAmount: number | null;
  fee: number;
}

let feeRules: FeeRule[] = [
  { id: 'fr-1', minAmount: 1,    maxAmount: 100,  fee: 5  },
  { id: 'fr-2', minAmount: 101,  maxAmount: 300,  fee: 10 },
  { id: 'fr-3', minAmount: 301,  maxAmount: 500,  fee: 15 },
  { id: 'fr-4', minAmount: 501,  maxAmount: 1000, fee: 20 },
  { id: 'fr-5', minAmount: 1001, maxAmount: null, fee: 30 },
];

// ─── GET /api/fee-rules ───────────────────────────────────────────────────── //

router.get('/', (_req: Request, res: Response, next: NextFunction) => {
  try {
    return res.status(200).json([...feeRules]);
  } catch (err) {
    return next(err);
  }
});

// ─── POST /api/fee-rules ──────────────────────────────────────────────────── //

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { minAmount, maxAmount, fee } = req.body as Omit<FeeRule, 'id'>;

    if (minAmount === undefined || fee === undefined) {
      return res.status(400).json({ status: 'fail', message: 'minAmount and fee are required' });
    }

    const newRule: FeeRule = {
      id: `fr-${Math.random().toString(36).substring(2, 9)}`,
      minAmount,
      maxAmount: maxAmount ?? null,
      fee,
    };

    feeRules.push(newRule);
    console.log(`[FeeRules] Added rule: ${newRule.id}`);
    return res.status(201).json(newRule);
  } catch (err) {
    return next(err);
  }
});

// ─── PUT /api/fee-rules/:id ───────────────────────────────────────────────── //

router.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { minAmount, maxAmount, fee } = req.body as Omit<FeeRule, 'id'>;

    const idx = feeRules.findIndex((r) => r.id === id);
    if (idx === -1) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    const updated: FeeRule = { id, minAmount, maxAmount: maxAmount ?? null, fee };
    feeRules[idx] = updated;
    console.log(`[FeeRules] Updated rule: ${id}`);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

// ─── DELETE /api/fee-rules/:id ───────────────────────────────────────────── //

router.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const before = feeRules.length;
    feeRules = feeRules.filter((r) => r.id !== id);

    if (feeRules.length === before) {
      return res.status(404).json({ status: 'fail', message: 'Fee rule not found' });
    }

    console.log(`[FeeRules] Deleted rule: ${id}`);
    return res.status(200).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
