import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Log adherence
router.post('/log', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { medicationId, status, scheduledTime, takenAt, snoozedUntil } = req.body;

    if (!medicationId || !status || !scheduledTime) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' },
      });
    }

    // Verify medication belongs to user
    const medCheck = await query(`SELECT user_id FROM medications WHERE id = $1`, [medicationId]);
    if (medCheck.rows.length === 0 || medCheck.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const id = randomUUID();
    const result = await query(
      `INSERT INTO adherence_logs (id, medication_id, user_id, scheduled_time, taken_at, status, snoozed_until)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [id, medicationId, userId, scheduledTime, takenAt || null, status, snoozedUntil || null]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to log adherence:', error);
    res.status(500).json({
      success: false,
      error: { code: 'LOG_ERROR', message: 'Failed to log adherence' },
    });
  }
});

// Get adherence history
router.get('/history', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { medicationId, startDate, endDate, limit = 100, offset = 0 } = req.query;

    let whereClause = 'user_id = $1';
    const params: any[] = [userId];

    if (medicationId) {
      whereClause += ` AND medication_id = $${params.length + 1}`;
      params.push(medicationId);
    }

    if (startDate) {
      whereClause += ` AND scheduled_time >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      whereClause += ` AND scheduled_time <= $${params.length + 1}`;
      params.push(endDate);
    }

    const result = await query(
      `SELECT al.*, m.name, m.dosage 
       FROM adherence_logs al
       JOIN medications m ON al.medication_id = m.id
       WHERE ${whereClause}
       ORDER BY al.scheduled_time DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch adherence history:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch history' },
    });
  }
});

// Get calendar heatmap data (30-day view)
router.get('/calendar', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { startDate, endDate } = req.query;

    const result = await query(
      `SELECT DATE(scheduled_time) as date, 
              COUNT(*) as total_doses,
              COUNT(CASE WHEN status = 'taken' THEN 1 END) as taken_doses,
              ROUND(COUNT(CASE WHEN status = 'taken' THEN 1 END)::numeric / COUNT(*) * 100) as adherence_percentage
       FROM adherence_logs
       WHERE user_id = $1 
       AND scheduled_time >= COALESCE($2::timestamp, NOW() - INTERVAL '30 days')
       AND scheduled_time <= COALESCE($3::timestamp, NOW())
       GROUP BY DATE(scheduled_time)
       ORDER BY date DESC`,
      [userId, startDate || null, endDate || null]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch calendar data:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch calendar data' },
    });
  }
});

// Get current adherence streak
router.get('/streak', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const result = await query(
      `WITH daily_adherence AS (
        SELECT DATE(scheduled_time) as date,
               COUNT(CASE WHEN status = 'taken' THEN 1 END)::numeric / COUNT(*) as adherence_rate
        FROM adherence_logs
        WHERE user_id = $1
        GROUP BY DATE(scheduled_time)
      ),
      streak AS (
        SELECT COUNT(*) as days
        FROM daily_adherence
        WHERE date >= CURRENT_DATE - INTERVAL '1 day' * ROW_NUMBER() OVER (ORDER BY date DESC)
        AND adherence_rate = 1
      )
      SELECT COALESCE((SELECT days FROM streak LIMIT 1), 0) as current_streak`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        currentStreak: result.rows[0]?.current_streak || 0,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch streak:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch streak' },
    });
  }
});

// Get adherence statistics
router.get('/stats', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { period = 'month' } = req.query;

    let interval = 'INTERVAL \'30 days\'';
    if (period === 'week') interval = 'INTERVAL \'7 days\'';
    if (period === 'day') interval = 'INTERVAL \'1 day\'';

    const result = await query(
      `SELECT 
        COUNT(*) as total_doses,
        COUNT(CASE WHEN status = 'taken' THEN 1 END) as taken_doses,
        COUNT(CASE WHEN status = 'missed' THEN 1 END) as missed_doses,
        ROUND(COUNT(CASE WHEN status = 'taken' THEN 1 END)::numeric / COUNT(*) * 100) as adherence_percentage
       FROM adherence_logs
       WHERE user_id = $1 AND scheduled_time >= NOW() - ${interval}`,
      [userId]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to fetch stats:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch stats' },
    });
  }
});

export default router;
