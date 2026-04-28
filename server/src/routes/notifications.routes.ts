import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import FCMService from '../services/fcm.service.js';

const router = Router();

/**
 * Subscribe device to push notifications
 */
router.post('/subscribe', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { fcmToken, deviceName } = req.body;

    if (!fcmToken) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'FCM token is required' },
      });
    }

    const success = await FCMService.subscribeDevice(userId, fcmToken, deviceName);

    res.json({
      success,
      data: { message: 'Device subscribed successfully' },
    });
  } catch (error) {
    logger.error('Failed to subscribe device:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SUBSCRIPTION_ERROR', message: 'Failed to subscribe device' },
    });
  }
});

/**
 * Unsubscribe device from push notifications
 */
router.post('/unsubscribe', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'FCM token is required' },
      });
    }

    const success = await FCMService.unsubscribeDevice(fcmToken);

    res.json({
      success,
      data: { message: 'Device unsubscribed successfully' },
    });
  } catch (error) {
    logger.error('Failed to unsubscribe device:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UNSUBSCRIPTION_ERROR', message: 'Failed to unsubscribe device' },
    });
  }
});

/**
 * Get user's subscribed devices
 */
router.get('/devices', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const devices = await FCMService.getUserDevices(userId);

    res.json({
      success: true,
      data: devices,
    });
  } catch (error) {
    logger.error('Failed to fetch devices:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch devices' },
    });
  }
});

/**
 * Get user's notifications
 */
router.get('/list', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { limit = 50, offset = 0 } = req.query;

    const res_query = await query(
      `SELECT id, type, title, message, status, created_at 
       FROM notifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const countRes = await query(
      `SELECT COUNT(*) as total FROM notifications WHERE user_id = $1`,
      [userId]
    );

    res.json({
      success: true,
      data: res_query.rows,
      pagination: {
        total: parseInt(countRes.rows[0].total),
        limit,
        offset,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch notifications:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch notifications' },
    });
  }
});

/**
 * Mark notification as read
 */
router.put('/notifications/:id/read', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const notifRes = await query(
      `SELECT id FROM notifications WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (notifRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Notification not found' },
      });
    }

    await query(
      `UPDATE notifications SET status = $1 WHERE id = $2`,
      ['read', id]
    );

    res.json({
      success: true,
      data: { message: 'Notification marked as read' },
    });
  } catch (error) {
    logger.error('Failed to mark notification as read:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update notification' },
    });
  }
});

/**
 * Mark all notifications as read
 */
router.put('/mark-all-read', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    await query(
      `UPDATE notifications SET status = $1 WHERE user_id = $2 AND status = $3`,
      ['read', userId, 'pending']
    );

    res.json({
      success: true,
      data: { message: 'All notifications marked as read' },
    });
  } catch (error) {
    logger.error('Failed to mark all notifications as read:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update notifications' },
    });
  }
});

/**
 * Delete notification
 */
router.delete('/notifications/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const notifRes = await query(
      `SELECT id FROM notifications WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (notifRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Notification not found' },
      });
    }

    await query(
      `DELETE FROM notifications WHERE id = $1`,
      [id]
    );

    res.json({
      success: true,
      data: { message: 'Notification deleted' },
    });
  } catch (error) {
    logger.error('Failed to delete notification:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_ERROR', message: 'Failed to delete notification' },
    });
  }
});

export default router;
