import { Router } from 'express';
import healthRouter from './health.route';
//import authRouter from './auth.route';

const router = Router();

// Register api modules
router.use('/health', healthRouter);
//router.use('/auth', authRouter);

export default router;