import { Router, Request, Response } from 'express';
import { loginLimiter, passwordResetLimiter } from '../middleware/rateLimit.middleware.js';
import * as authService from '../services/auth.service.js';
import * as userModel from '../models/user.model.js';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';

const router = Router();

// Register
router.post('/register', loginLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    // Validation
    if (!email || !password || !firstName || !role) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Missing required fields' },
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: { code: 'WEAK_PASSWORD', message: 'Password must be at least 8 characters' },
      });
    }

    // Advanced Password Complexity Validation
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'COMPLEXITY_REQUIRED',
          message: 'Password must contain uppercase, lowercase, numbers, and special characters',
        },
      });
    }

    // Check if user exists
    const existingUser = await userModel.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: { code: 'USER_EXISTS', message: 'Email already registered' },
      });
    }

    // Hash password and create user
    const passwordHash = await authService.hashPassword(password);
    const user = await userModel.createUser(email, passwordHash, firstName, lastName, role);

    const accessToken = authService.generateAccessToken(user.id, user.email, user.role);
    const refreshToken = authService.generateRefreshToken(user.id);

    logger.info(`User registered: ${user.email}`);

    res.status(201).json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          role: user.role,
          onboardingComplete: user.onboarding_complete,
        },
      },
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_ERROR', message: 'Failed to register user' },
    });
  }
});

// Login
router.post('/login', loginLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Email and password required' },
      });
    }

    const user = await userModel.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    const passwordValid = await authService.comparePasswords(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    // Check if MFA is enabled
    if (user.mfa_enabled && user.role === 'caregiver') {
      return res.status(200).json({
        success: true,
        data: {
          mfaRequired: true,
          userId: user.id,
          message: 'MFA verification required',
        },
      });
    }

    const accessToken = authService.generateAccessToken(user.id, user.email, user.role);
    const refreshToken = authService.generateRefreshToken(user.id);

    logger.info(`User logged in: ${user.email}`);

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          role: user.role,
          onboardingComplete: user.onboarding_complete,
        },
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'LOGIN_ERROR', message: 'Login failed' },
    });
  }
});

// Refresh token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_REFRESH_TOKEN', message: 'Refresh token required' },
      });
    }

    const decoded = authService.verifyToken(refreshToken, true);
    if (!decoded) {
      return res.status(403).json({
        success: false,
        error: { code: 'INVALID_REFRESH_TOKEN', message: 'Invalid refresh token' },
      });
    }

    const user = await userModel.getUserById(decoded.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found' },
      });
    }

    const newAccessToken = authService.generateAccessToken(user.id, user.email, user.role);
    const newRefreshToken = authService.generateRefreshToken(user.id);

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'REFRESH_ERROR', message: 'Failed to refresh token' },
    });
  }
});

// MFA Setup
router.post('/mfa/setup', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const user = await userModel.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found' },
      });
    }

    const { secret, qrCode } = authService.generateMFASecret(user.email);
    const backupCodes = authService.generateBackupCodes();

    res.json({
      success: true,
      data: { secret, qrCode, backupCodes },
    });
  } catch (error) {
    logger.error('MFA setup error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'MFA_SETUP_ERROR', message: 'Failed to setup MFA' },
    });
  }
});

// MFA Verify
router.post('/mfa/verify', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { secret, token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: { code: 'NO_TOKEN', message: 'MFA token required' },
      });
    }

    const isValid = authService.verifyMFAToken(secret, token);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_MFA_TOKEN', message: 'Invalid MFA token' },
      });
    }

    await userModel.enableMFA(userId, secret);
    logger.info(`MFA enabled for user: ${userId}`);

    res.json({
      success: true,
      data: { message: 'MFA enabled successfully' },
    });
  } catch (error) {
    logger.error('MFA verification error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'MFA_VERIFY_ERROR', message: 'Failed to verify MFA' },
    });
  }
});

// Caregiver MFA Verification (post-login)
router.post('/mfa/verify-login', async (req: Request, res: Response) => {
  try {
    const { userId, token } = req.body;

    if (!userId || !token) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'User ID and token required' },
      });
    }

    const secret = await userModel.getMFASecret(userId);
    if (!secret) {
      return res.status(400).json({
        success: false,
        error: { code: 'MFA_NOT_ENABLED', message: 'MFA not enabled for this user' },
      });
    }

    const isValid = authService.verifyMFAToken(secret, token);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_MFA_TOKEN', message: 'Invalid MFA token' },
      });
    }

    const user = await userModel.getUserById(userId);
    const accessToken = authService.generateAccessToken(user.id, user.email, user.role);
    const refreshToken = authService.generateRefreshToken(user.id);

    logger.info(`Caregiver logged in with MFA: ${user.email}`);

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          role: user.role,
        },
      },
    });
  } catch (error) {
    logger.error('MFA login verification error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'MFA_LOGIN_ERROR', message: 'MFA verification failed' },
    });
  }
});

// Logout
router.post('/logout', authenticateJWT, async (req: Request, res: Response) => {
  try {
    // Token invalidation would be handled via Redis in production
    logger.info(`User logged out: ${(req as any).userId}`);
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'LOGOUT_ERROR', message: 'Logout failed' },
    });
  }
});

export default router;
