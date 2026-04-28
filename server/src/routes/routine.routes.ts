import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Get all routines
router.get('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const result = await query(
      `SELECT * FROM routine_reminders WHERE user_id = $1 AND is_active = true ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch routines:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch routines' },
    });
  }
});

// Create routine
router.post('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { type, label, frequency, timesOfDay, daysOfWeek, notes } = req.body;

    if (!type || !label || !frequency) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' },
      });
    }

    const id = randomUUID();
    const result = await query(
      `INSERT INTO routine_reminders (id, user_id, type, label, frequency, times_of_day, days_of_week, notes, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       RETURNING *`,
      [id, userId, type, label, frequency, JSON.stringify(timesOfDay || []), JSON.stringify(daysOfWeek || []), notes || null]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to create routine:', error);
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_ERROR', message: 'Failed to create routine' },
    });
  }
});

// Update routine
router.put('/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    const { label, frequency, timesOfDay, daysOfWeek, notes } = req.body;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM routine_reminders WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const updateFields = [];
    const updateValues = [id];
    let paramCount = 2;

    if (label) {
      updateFields.push(`label = $${paramCount++}`);
      updateValues.push(label);
    }
    if (frequency) {
      updateFields.push(`frequency = $${paramCount++}`);
      updateValues.push(frequency);
    }
    if (timesOfDay) {
      updateFields.push(`times_of_day = $${paramCount++}`);
      updateValues.push(JSON.stringify(timesOfDay));
    }
    if (daysOfWeek) {
      updateFields.push(`days_of_week = $${paramCount++}`);
      updateValues.push(JSON.stringify(daysOfWeek));
    }
    if (notes) {
      updateFields.push(`notes = $${paramCount++}`);
      updateValues.push(notes);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'No fields to update' },
      });
    }

    const result = await query(
      `UPDATE routine_reminders SET ${updateFields.join(', ')} WHERE id = $1 RETURNING *`,
      updateValues
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to update routine:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update routine' },
    });
  }
});

// Delete routine
router.delete('/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM routine_reminders WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    await query(`UPDATE routine_reminders SET is_active = false WHERE id = $1`, [id]);

    res.json({
      success: true,
      message: 'Routine deleted',
    });
  } catch (error) {
    logger.error('Failed to delete routine:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_ERROR', message: 'Failed to delete routine' },
    });
  }
});

// Pause routine
router.post('/:id/pause', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    const { pausedUntil } = req.body;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM routine_reminders WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `UPDATE routine_reminders SET is_paused = true, paused_until = $2 WHERE id = $1 RETURNING *`,
      [id, pausedUntil || null]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to pause routine:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PAUSE_ERROR', message: 'Failed to pause routine' },
    });
  }
});

// Resume routine
router.post('/:id/resume', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM routine_reminders WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `UPDATE routine_reminders SET is_paused = false, paused_until = NULL WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to resume routine:', error);
    res.status(500).json({
      success: false,
      error: { code: 'RESUME_ERROR', message: 'Failed to resume routine' },
    });
  }
});

export default router;
