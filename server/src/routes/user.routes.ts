import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import * as userModel from '../models/user.model.js';
import logger from '../utils/logger.js';

const router = Router();

// Get current user profile
router.get('/profile', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const user = await userModel.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found' },
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        age: user.age,
        role: user.role,
        conditions: user.conditions || [],
        wakeTime: user.wake_time,
        sleepTime: user.sleep_time,
        fontSizePreference: user.font_size_preference,
        mfaEnabled: user.mfa_enabled,
        caregiverId: user.caregiver_id,
        lastMoodScore: user.last_mood_score,
        onboardingComplete: user.onboarding_complete,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch user profile:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch profile' },
    });
  }
});

// Update user profile
router.put('/profile', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { firstName, lastName, age, conditions, wakeTime, sleepTime, fontSizePreference } = req.body;

    const updates: Record<string, any> = {};
    if (firstName) updates.first_name = firstName;
    if (lastName !== undefined) updates.last_name = lastName;
    if (age) updates.age = age;
    if (conditions) updates.conditions = conditions;
    if (wakeTime) updates.wake_time = wakeTime;
    if (sleepTime) updates.sleep_time = sleepTime;
    if (fontSizePreference) updates.font_size_preference = fontSizePreference;

    const updatedUser = await userModel.updateUserProfile(userId, updates);

    logger.info(`User profile updated: ${userId}`);

    res.json({
      success: true,
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.first_name,
        lastName: updatedUser.last_name,
        age: updatedUser.age,
        conditions: updatedUser.conditions,
        wakeTime: updatedUser.wake_time,
        sleepTime: updatedUser.sleep_time,
        fontSizePreference: updatedUser.font_size_preference,
      },
    });
  } catch (error) {
    logger.error('Failed to update user profile:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update profile' },
    });
  }
});

// Complete onboarding
router.put('/onboarding', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { conditions, wakeTime, sleepTime, fontSizePreference } = req.body;

    const updates: Record<string, any> = {};
    if (conditions) updates.conditions = conditions;
    if (wakeTime) updates.wake_time = wakeTime;
    if (sleepTime) updates.sleep_time = sleepTime;
    if (fontSizePreference) updates.font_size_preference = fontSizePreference;

    await userModel.updateUserProfile(userId, updates);
    const updatedUser = await userModel.completeOnboarding(userId);

    logger.info(`Onboarding completed for user: ${userId}`);

    res.json({
      success: true,
      data: {
        id: updatedUser.id,
        onboardingComplete: updatedUser.onboarding_complete,
      },
    });
  } catch (error) {
    logger.error('Failed to complete onboarding:', error);
    res.status(500).json({
      success: false,
      error: { code: 'ONBOARDING_ERROR', message: 'Failed to complete onboarding' },
    });
  }
});

// Update preferences
router.put('/preferences', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { wakeTime, sleepTime, fontSizePreference } = req.body;

    const updates: Record<string, any> = {};
    if (wakeTime) updates.wake_time = wakeTime;
    if (sleepTime) updates.sleep_time = sleepTime;
    if (fontSizePreference) updates.font_size_preference = fontSizePreference;

    const updatedUser = await userModel.updateUserProfile(userId, updates);

    res.json({
      success: true,
      data: {
        wakeTime: updatedUser.wake_time,
        sleepTime: updatedUser.sleep_time,
        fontSizePreference: updatedUser.font_size_preference,
      },
    });
  } catch (error) {
    logger.error('Failed to update preferences:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update preferences' },
    });
  }
});

export default router;
