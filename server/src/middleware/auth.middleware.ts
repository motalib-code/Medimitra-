import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
  userId?: string;
  user?: any;
}

export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: { code: 'NO_TOKEN', message: 'No token provided' } });
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err, decoded: any) => {
    if (err) {
      return res.status(403).json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Invalid token' } });
    }
    req.userId = decoded.id;
    req.user = decoded;
    next();
  });
};

export const authMiddleware = authenticateJWT;

export default authenticateJWT;
