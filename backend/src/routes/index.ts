import { Router } from 'express';
import healthRouter      from './health.route';
import authRouter        from './auth.route';
import profileRouter     from './profile.route';
import feeRulesRouter    from './fee-rules.route';
import transactionsRouter from './transactions.route';
import reportsRouter     from './reports.route';
import homeRouter        from './home.route';
import usersRouter       from './users.route';

const router = Router();

// ── Core ──
router.use('/health',       healthRouter);

// ── Auth ──
router.use('/auth',         authRouter);

// ── App Resources ──
router.use('/profile',      profileRouter);
router.use('/fee-rules',    feeRulesRouter);
router.use('/transactions', transactionsRouter);
router.use('/reports',      reportsRouter);
router.use('/home',         homeRouter);
router.use('/users',        usersRouter);

export default router;