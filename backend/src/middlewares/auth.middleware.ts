import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { Role } from '@prisma/client';
import prisma from '../utils/prisma';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// ─── Authenticate JWT (Access Token) ─────────────────────────────────────────

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (decoded) {
      req.user = decoded;
      return next();
    }
  }

  res.status(401).json({ error: 'Unauthorized: Invalid or missing token' });
};

// ─── Require Mobile Verified ─────────────────────────────────────────────────

export const requireMobileVerified = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { isMobileVerified: true },
  });

  if (!user || !user.isMobileVerified) {
    return res.status(403).json({
      error: 'Mobile number not verified. Please verify your mobile number to access this resource.',
      code: 'MOBILE_NOT_VERIFIED',
    });
  }

  next();
};

// ─── Require Role ─────────────────────────────────────────────────────────────

export const requireRole = (roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role as Role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};
