import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    mobileNumber: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-ecashhub') as {
      userId: string;
      mobileNumber: string;
    };

    // Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, mobileNumber: true }
    });

    if (!user) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized: User no longer exists' });
    }

    // Attach user to request
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ status: 'fail', message: 'Unauthorized: Invalid token' });
  }
};
