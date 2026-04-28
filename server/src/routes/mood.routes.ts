import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import { processMessage } from '../services/ai.service.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Submit mood check-in
router.post('/checkin', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { score, note } = req.body;

    if (!score || score < 1 || score > 5) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Mood score must be between 1 and 5' },
      });
    }

    const id = randomUUID();
    const sessionId = randomUUID();

    // Generate AI response using mood as context
    let aiResponse = '';
    try {
      const moodContext = `User submitted mood check-in with score ${score}/5. ${note ? `Note: ${note}` : ''}. Please provide a warm, supportive, personalized response based on this mood.`;
      const aiResult = await processMessage(userId, sessionId, moodContext);
      aiResponse = aiResult.response;
    } catch (error) {
      logger.warn('Failed to generate AI response for mood:', error);
      aiResponse = 'Thank you for sharing how you\'re feeling. Remember to be kind to yourself today.';
    }

    // Save mood log
    const result = await query(
      `INSERT INTO mood_logs (id, user_id, score, note, ai_response)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, userId, score, note || null, aiResponse]
    );

    // Update user's last mood
    await query(
      `UPDATE users SET last_mood_score = $1, last_mood_date = CURRENT_DATE WHERE id = $2`,
      [score, userId]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to save mood check-in:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SAVE_ERROR', message: 'Failed to save mood check-in' },
    });
  }
});

// Get mood history
router.get('/history', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { startDate, endDate, limit = 100, offset = 0 } = req.query;

    let whereClause = 'user_id = $1';
    const params: any[] = [userId];

    if (startDate) {
      whereClause += ` AND logged_at >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      whereClause += ` AND logged_at <= $${params.length + 1}`;
      params.push(endDate);
    }

    const result = await query(
      `SELECT * FROM mood_logs
       WHERE ${whereClause}
       ORDER BY logged_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch mood history:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch history' },
    });
  }
});

// Get mood trends (weekly averages)
router.get('/trends', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { weeks = 4 } = req.query;

    const result = await query(
      `SELECT 
        DATE_TRUNC('week', logged_at) as week_start,
        ROUND(AVG(score)::numeric, 1) as average_mood,
        COUNT(*) as checkins
       FROM mood_logs
       WHERE user_id = $1 AND logged_at >= NOW() - INTERVAL '1 week' * $2
       GROUP BY DATE_TRUNC('week', logged_at)
       ORDER BY week_start DESC`,
      [userId, weeks]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch mood trends:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch trends' },
    });
  }
});

// Get today's mood (if exists)
router.get('/today', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const result = await query(
      `SELECT * FROM mood_logs
       WHERE user_id = $1 AND DATE(logged_at) = CURRENT_DATE
       ORDER BY logged_at DESC
       LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: null,
        message: 'No mood log for today',
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to fetch today\'s mood:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch today\'s mood' },
    });
  }
});

export default router;
