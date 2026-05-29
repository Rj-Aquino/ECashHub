import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const uptime = process.uptime();

    let dbStatus = 'disconnected';
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = 'connected';
    } catch (error) {
      dbStatus = 'error';
    }

    const health = {
      status: dbStatus === 'connected' ? 'OK' : 'DEGRADED',
      timestamp: new Date(),
      uptime,
      services: {
        api: 'healthy',
        database: dbStatus,
      },
    };

    if (dbStatus !== 'connected') {
      return res.status(503).json(health);
    }

    return res.status(200).json(health);
  } catch (error) {
    return next(error);
  }
});

export default router;