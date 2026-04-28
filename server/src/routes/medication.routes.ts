import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Get all medications for user
router.get('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const result = await query(
      `SELECT * FROM medications WHERE user_id = $1 AND is_active = true ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch medications:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch medications' },
    });
  }
});

// Add new medication
router.post('/', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { name, dosage, unit, frequency, timesOfDay, startDate, endDate, notes } = req.body;

    if (!name || !dosage || !unit || !frequency || !startDate) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' },
      });
    }

    const id = randomUUID();
    const result = await query(
      `INSERT INTO medications (id, user_id, name, dosage, unit, frequency, times_of_day, start_date, end_date, notes, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
       RETURNING *`,
      [id, userId, name, dosage, unit, frequency, JSON.stringify(timesOfDay || []), startDate, endDate, notes]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to add medication:', error);
    res.status(500).json({
      success: false,
      error: { code: 'ADD_ERROR', message: 'Failed to add medication' },
    });
  }
});

// Update medication
router.put('/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    const { name, dosage, unit, frequency, timesOfDay, endDate, notes } = req.body;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM medications WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const updateFields = [];
    const updateValues = [id];
    let paramCount = 2;

    if (name) {
      updateFields.push(`name = $${paramCount++}`);
      updateValues.push(name);
    }
    if (dosage) {
      updateFields.push(`dosage = $${paramCount++}`);
      updateValues.push(dosage);
    }
    if (unit) {
      updateFields.push(`unit = $${paramCount++}`);
      updateValues.push(unit);
    }
    if (frequency) {
      updateFields.push(`frequency = $${paramCount++}`);
      updateValues.push(frequency);
    }
    if (timesOfDay) {
      updateFields.push(`times_of_day = $${paramCount++}`);
      updateValues.push(JSON.stringify(timesOfDay));
    }
    if (endDate) {
      updateFields.push(`end_date = $${paramCount++}`);
      updateValues.push(endDate);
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
      `UPDATE medications SET ${updateFields.join(', ')} WHERE id = $1 RETURNING *`,
      updateValues
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to update medication:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to update medication' },
    });
  }
});

// Delete medication (soft delete)
router.delete('/:id', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM medications WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    await query(`UPDATE medications SET is_active = false WHERE id = $1`, [id]);

    res.json({
      success: true,
      message: 'Medication deleted',
    });
  } catch (error) {
    logger.error('Failed to delete medication:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DELETE_ERROR', message: 'Failed to delete medication' },
    });
  }
});

// Pause medication
router.post('/:id/pause', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;
    const { pausedUntil } = req.body;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM medications WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `UPDATE medications SET is_active = false WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Medication paused',
    });
  } catch (error) {
    logger.error('Failed to pause medication:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PAUSE_ERROR', message: 'Failed to pause medication' },
    });
  }
});

// Resume medication
router.post('/:id/resume', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { id } = req.params;

    // Verify ownership
    const ownership = await query(`SELECT user_id FROM medications WHERE id = $1`, [id]);
    if (ownership.rows.length === 0 || ownership.rows[0].user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `UPDATE medications SET is_active = true WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Medication resumed',
    });
  } catch (error) {
    logger.error('Failed to resume medication:', error);
    res.status(500).json({
      success: false,
      error: { code: 'RESUME_ERROR', message: 'Failed to resume medication' },
    });
  }
});

export default router;
