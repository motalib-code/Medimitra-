import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import logger from '../utils/logger.js';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePasswords(plainPassword: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

export function generateAccessToken(userId: string, email: string, role: string): string {
  return jwt.sign(
    { id: userId, email, role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRY || '15m' }
  );
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
}

export function verifyToken(token: string, isRefresh: boolean = false): any {
  try {
    const secret = isRefresh ? process.env.JWT_REFRESH_SECRET! : process.env.JWT_SECRET!;
    return jwt.verify(token, secret);
  } catch (error) {
    logger.error('Token verification failed:', error);
    return null;
  }
}

export function generateMFASecret(email: string): { secret: string; qrCode: string } {
  const secret = speakeasy.generateSecret({
    name: `MediMitra (${email})`,
    issuer: 'MediMitra',
    length: 32,
  });

  return {
    secret: secret.base32,
    qrCode: secret.otpauth_url || '',
  };
}

export async function generateMFAQR(secret: string): Promise<string> {
  try {
    const qrCode = await QRCode.toDataURL(speakeasy.otpauthURL({
      secret,
      label: 'MediMitra',
      issuer: 'MediMitra',
    }));
    return qrCode;
  } catch (error) {
    logger.error('Failed to generate QR code:', error);
    throw error;
  }
}

export function verifyMFAToken(secret: string, token: string): boolean {
  try {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  } catch (error) {
    logger.error('MFA verification failed:', error);
    return false;
  }
}

export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    codes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
  }
  return codes;
}

export default {
  hashPassword,
  comparePasswords,
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  generateMFASecret,
  generateMFAQR,
  verifyMFAToken,
  generateBackupCodes,
};
