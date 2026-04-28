import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';

const router = Router();

// Link caregiver to patient
router.post('/link', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { caregiverEmail } = req.body;

    if (!caregiverEmail) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Caregiver email is required' },
      });
    }

    // Find caregiver by email
    const caregiverResult = await query(
      `SELECT id, role FROM users WHERE email = $1`,
      [caregiverEmail]
    );

    if (caregiverResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Caregiver not found' },
      });
    }

    const caregiver = caregiverResult.rows[0];
    if (caregiver.role !== 'caregiver') {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_ROLE', message: 'User is not a caregiver' },
      });
    }

    // Link caregiver to patient
    await query(
      `UPDATE users SET caregiver_id = $1 WHERE id = $2`,
      [caregiver.id, userId]
    );

    res.json({
      success: true,
      message: 'Caregiver linked successfully',
    });
  } catch (error) {
    logger.error('Failed to link caregiver:', error);
    res.status(500).json({
      success: false,
      error: { code: 'LINK_ERROR', message: 'Failed to link caregiver' },
    });
  }
});

// Unlink caregiver
router.delete('/unlink', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    await query(
      `UPDATE users SET caregiver_id = NULL WHERE id = $1`,
      [userId]
    );

    res.json({
      success: true,
      message: 'Caregiver unlinked',
    });
  } catch (error) {
    logger.error('Failed to unlink caregiver:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UNLINK_ERROR', message: 'Failed to unlink caregiver' },
    });
  }
});

// Get patient summary (for caregivers)
router.get('/patient-summary/:patientId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const caregiverId = (req as any).userId;
    const { patientId } = req.params;

    // Verify caregiver access
    const patientResult = await query(
      `SELECT * FROM users WHERE id = $1 AND caregiver_id = $2`,
      [patientId, caregiverId]
    );

    if (patientResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const patient = patientResult.rows[0];

    // Get last medication adherence
    const adherenceResult = await query(
      `SELECT DATE(scheduled_time) as date,
              COUNT(*) as total_doses,
              COUNT(CASE WHEN status = 'taken' THEN 1 END) as taken_doses
       FROM adherence_logs
       WHERE user_id = $1 AND scheduled_time >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(scheduled_time)
       ORDER BY date DESC`,
      [patientId]
    );

    // Get recent mood
    const moodResult = await query(
      `SELECT score, note, logged_at FROM mood_logs 
       WHERE user_id = $1 
       ORDER BY logged_at DESC LIMIT 1`,
      [patientId]
    );

    // Get recent symptoms
    const symptomResult = await query(
      `SELECT symptoms, logged_at FROM symptom_logs 
       WHERE user_id = $1 
       ORDER BY logged_at DESC LIMIT 1`,
      [patientId]
    );

    res.json({
      success: true,
      data: {
        patient: {
          id: patient.id,
          firstName: patient.first_name,
          lastName: patient.last_name,
          age: patient.age,
          conditions: patient.conditions,
          onboardingComplete: patient.onboarding_complete,
        },
        adherence: adherenceResult.rows,
        lastMood: moodResult.rows[0] || null,
        lastSymptoms: symptomResult.rows[0] || null,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch patient summary:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch summary' },
    });
  }
});

// Get caregiver alerts
router.get('/alerts/:patientId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const caregiverId = (req as any).userId;
    const { patientId } = req.params;

    // Verify caregiver access
    const accessCheck = await query(
      `SELECT id FROM users WHERE id = $1 AND caregiver_id = $2`,
      [patientId, caregiverId]
    );

    if (accessCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `SELECT * FROM caregiver_alerts
       WHERE caregiver_id = $1 AND patient_id = $2
       ORDER BY created_at DESC
       LIMIT 50`,
      [caregiverId, patientId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch alerts:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch alerts' },
    });
  }
});

// Mark alert as read
router.put('/alerts/:alertId/read', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const caregiverId = (req as any).userId;
    const { alertId } = req.params;

    // Verify ownership
    const alertCheck = await query(
      `SELECT caregiver_id FROM caregiver_alerts WHERE id = $1`,
      [alertId]
    );

    if (alertCheck.rows.length === 0 || alertCheck.rows[0].caregiver_id !== caregiverId) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    await query(
      `UPDATE caregiver_alerts SET is_read = true WHERE id = $1`,
      [alertId]
    );

    res.json({
      success: true,
      message: 'Alert marked as read',
    });
  } catch (error) {
    logger.error('Failed to mark alert as read:', error);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_ERROR', message: 'Failed to mark alert as read' },
    });
  }
});

// Get patient adherence calendar
router.get('/patient-adherence/:patientId', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const caregiverId = (req as any).userId;
    const { patientId } = req.params;

    // Verify access
    const accessCheck = await query(
      `SELECT id FROM users WHERE id = $1 AND caregiver_id = $2`,
      [patientId, caregiverId]
    );

    if (accessCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }

    const result = await query(
      `SELECT DATE(scheduled_time) as date,
              COUNT(*) as total_doses,
              COUNT(CASE WHEN status = 'taken' THEN 1 END) as taken_doses,
              ROUND(COUNT(CASE WHEN status = 'taken' THEN 1 END)::numeric / COUNT(*) * 100) as adherence_percentage
       FROM adherence_logs
       WHERE user_id = $1 AND scheduled_time >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(scheduled_time)
       ORDER BY date DESC`,
      [patientId]
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Failed to fetch patient adherence:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch adherence' },
    });
  }
});

export default router;
