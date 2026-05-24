import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// ─── Hardcoded in-memory profile ─────────────────────────────────────────── //

type SmsPermission = 'GRANTED' | 'DENIED';

interface ProfileData {
  name: string;
  plan: string;
  totalProfit: number;
  transactions: number;
  memberSince: string;
  storeName: string;
  smsPermission: SmsPermission;
}

let profile: ProfileData = {
  name: 'John Dela Cruz',
  plan: 'Standard',
  totalProfit: 28000,
  transactions: 1200,
  memberSince: 'Jan 2024',
  storeName: "John's E-Cash Hub",
  smsPermission: 'GRANTED',
};

// ─── GET /api/profile ─────────────────────────────────────────────────────── //

router.get('/', (_req: Request, res: Response, next: NextFunction) => {
  try {
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
});

// ─── PATCH /api/profile/permission ───────────────────────────────────────── //

router.patch('/permission', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { smsPermission } = req.body as { smsPermission?: SmsPermission };

    if (!smsPermission || !['GRANTED', 'DENIED'].includes(smsPermission)) {
      return res.status(400).json({ status: 'fail', message: 'smsPermission must be GRANTED or DENIED' });
    }

    profile.smsPermission = smsPermission;
    console.log(`[Profile] SMS permission updated to: ${smsPermission}`);
    return res.status(200).json(profile);
  } catch (err) {
    return next(err);
  }
});

export default router;
