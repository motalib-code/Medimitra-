import { Router, Request, Response } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { query, pool } from '../config/database.js';
import logger from '../utils/logger.js';
import { randomUUID } from 'crypto';
import { PDFService } from '../services/pdf.service.js';

const router = Router();

// Log symptoms
router.post('/log', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { symptoms, notes, moodAtLog } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Symptoms array is required' },
      });
    }

    const id = randomUUID();
    const result = await query(
      `INSERT INTO symptom_logs (id, user_id, symptoms, notes, mood_at_log)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, userId, JSON.stringify(symptoms), notes || null, moodAtLog || null]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    logger.error('Failed to log symptoms:', error);
    res.status(500).json({
      success: false,
      error: { code: 'LOG_ERROR', message: 'Failed to log symptoms' },
    });
  }
});

// Get symptom history
router.get('/history', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { startDate, endDate, limit = 50, offset = 0 } = req.query;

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
      `SELECT * FROM symptom_logs
       WHERE ${whereClause}
       ORDER BY logged_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    const countResult = await query(
      `SELECT COUNT(*) as total FROM symptom_logs WHERE ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        offset,
        limit,
      },
    });
  } catch (error) {
    logger.error('Failed to fetch symptom history:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch history' },
    });
  }
});

// Get symptom trends
router.get('/trends', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { period = 'month' } = req.query;

    let interval = 'INTERVAL \'30 days\'';
    if (period === 'week') interval = 'INTERVAL \'7 days\'';

    // Fetch symptom logs for period
    const result = await query(
      `SELECT symptoms, logged_at 
       FROM symptom_logs
       WHERE user_id = $1 AND logged_at >= NOW() - ${interval}
       ORDER BY logged_at ASC`,
      [userId]
    );

    // Group symptoms and calculate trends
    const trends: Record<string, any[]> = {};

    result.rows.forEach((row) => {
      const symptomsData = Array.isArray(row.symptoms) ? row.symptoms : JSON.parse(row.symptoms);
      symptomsData.forEach((symptom: any) => {
        if (!trends[symptom.name]) {
          trends[symptom.name] = [];
        }
        trends[symptom.name].push({
          date: row.logged_at,
          severity: symptom.severity,
        });
      });
    });

    res.json({
      success: true,
      data: Object.entries(trends).map(([symptom, data]) => ({
        symptom,
        data,
        average: data.reduce((sum, d) => sum + d.severity, 0) / data.length,
      })),
    });
  } catch (error) {
    logger.error('Failed to fetch trends:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch trends' },
    });
  }
});

// Get condition-specific template
router.get('/templates/:condition', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { condition } = req.params;

    // Define templates for common conditions
    const templates: Record<string, any> = {
      diabetes: {
        symptoms: [
          { name: 'Blood Sugar Level (mg/dL)', unit: 'mg/dL' },
          { name: 'Fatigue', unit: '1-10' },
          { name: 'Thirst', unit: '1-10' },
          { name: 'Blurred Vision', unit: '1-10' },
          { name: 'Numbness/Tingling', unit: '1-10' },
        ],
      },
      hypertension: {
        symptoms: [
          { name: 'Blood Pressure (mmHg)', unit: 'mmHg' },
          { name: 'Headache', unit: '1-10' },
          { name: 'Dizziness', unit: '1-10' },
          { name: 'Chest Pain', unit: '1-10' },
          { name: 'Shortness of Breath', unit: '1-10' },
        ],
      },
      copd: {
        symptoms: [
          { name: 'Cough Severity', unit: '1-10' },
          { name: 'Shortness of Breath', unit: '1-10' },
          { name: 'Sputum Production', unit: '1-10' },
          { name: 'Wheezing', unit: '1-10' },
          { name: 'Chest Tightness', unit: '1-10' },
        ],
      },
      general: {
        symptoms: [
          { name: 'Overall Wellness', unit: '1-10' },
          { name: 'Pain Level', unit: '1-10' },
          { name: 'Energy Level', unit: '1-10' },
          { name: 'Sleep Quality', unit: '1-10' },
        ],
      },
    };

    const template = templates[condition.toLowerCase()] || templates['general'];

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    logger.error('Failed to fetch template:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch template' },
    });
  }
});

// Export symptoms as PDF report
router.get('/export/pdf', authenticateJWT, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { type = 'symptom', days = 30 } = req.query;

    // Get user name for PDF
    const userRes = await query('SELECT first_name FROM users WHERE id = $1', [userId]);

    if (userRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }

    const userName = userRes.rows[0].first_name || 'Patient';
    const client = await pool.connect();

    try {
      let pdfBuffer: Buffer;

      if (type === 'adherence') {
        pdfBuffer = await PDFService.generateAdherenceReport(userId, userName, client);
      } else if (type === 'comprehensive') {
        pdfBuffer = await PDFService.generateHealthReport(userId, userName, client);
      } else {
        // Default: symptom report
        pdfBuffer = await PDFService.generateSymptomReport(
          userId,
          userName,
          parseInt(days as string) || 30,
          client
        );
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="health-report-${new Date().toISOString().split('T')[0]}.pdf"`);
      res.send(pdfBuffer);

      logger.info(`PDF exported for user ${userId}`);
    } finally {
      client.release();
    }
  } catch (error) {
    logger.error('Failed to generate PDF:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PDF_GENERATION_ERROR', message: 'Failed to generate PDF report' },
    });
  }
});

export default router;
