import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { safetyMiddleware } from '../middleware/safety.middleware.js';
import { chatLimiter } from '../middleware/rateLimit.middleware.js';
import * as aiService from '../services/ai.service.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Send message and get AI response
router.post('/message', authenticateJWT, safetyMiddleware, chatLimiter, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { message, sessionId } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'EMPTY_MESSAGE', message: 'Message cannot be empty' },
      });
    }

    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = randomUUID();
    }

    const result = await aiService.processMessage(userId, currentSessionId, message);

    res.json({
      success: true,
      data: {
        sessionId: currentSessionId,
        userMessage: message,
        aiResponse: result.response,
        crisisFlag: result.crisisFlag,
        emergency: result.emergency,
      },
    });
  } catch (error) {
    logger.error('Failed to send message:', error);
    res.status(500).json({
      success: false,
      error: { code: 'MESSAGE_ERROR', message: 'Failed to process message' },
    });
  }
});

// Get chat history
router.get('/history/:sessionId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = (req as any).userId;

    // Verify user owns this session
    const sessionCheck = await query(`SELECT user_id FROM chat_messages WHERE session_id = $1 LIMIT 1`, [sessionId]);
    if (sessionCheck.rows.length === 0 || sessionCheck.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `SELECT id, role, content, crisis_flag, created_at FROM chat_messages 
       WHERE session_id = $1 
       ORDER BY created_at ASC`,
      [sessionId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch chat history:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch history' },
    });
  }
});

// Get all sessions
router.get('/sessions', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const result = await query(
      `SELECT DISTINCT session_id, MIN(created_at) as started_at, MAX(created_at) as last_message_at, 
              COUNT(*) as message_count
       FROM chat_messages 
       WHERE user_id = $1 
       GROUP BY session_id 
       ORDER BY MAX(created_at) DESC 
       LIMIT 30`,
      [userId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch sessions:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch sessions' },
    });
  }
});

// Delete session
router.delete('/session/:sessionId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = (req as any).userId;

    // Verify user owns this session
    const sessionCheck = await query(
      `SELECT user_id FROM chat_messages WHERE session_id = $1 LIMIT 1`,
      [sessionId]
    );

    if (sessionCheck.rows.length === 0 || sessionCheck.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    await query(`DELETE FROM chat_messages WHERE session_id = $1`, [sessionId]);

    logger.info(`Chat session deleted: ${sessionId}`);

    res.json({
      success: true,
      data: { message: 'Session deleted' },
    });
  } catch (error) {
    logger.error('Failed to delete session:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_ERROR', message: 'Failed to delete session' },
    });
  }
});

export default router;
