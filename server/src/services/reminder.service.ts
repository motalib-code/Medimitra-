import cron from 'node-cron';
import { query, pool } from '../config/database.js';
import logger from '../utils/logger.js';
import { differenceInMinutes, addMinutes } from 'date-fns';
import Redis from 'redis';

let redisClient: any = null;

interface PendingReminder {
  medicationId: string;
  userId: string;
  medicationName: string;
  dosage: string;
  unit: string;
  reminderTime: string;
}

export class ReminderService {
  /**
   * Initialize the reminder scheduler
   */
  static async initialize(redis: any) {
    redisClient = redis;
    logger.info('Initializing Reminder Service');

    // Run every minute
    cron.schedule('* * * * *', async () => {
      try {
        await ReminderService.checkAndDispatchReminders();
      } catch (error) {
        logger.error('Error in reminder scheduler:', error);
      }
    });

    logger.info('Reminder scheduler started - will check every minute');
  }

  /**
   * Check for medications due in the next minute and send reminders
   */
  static async checkAndDispatchReminders() {
    try {
      const now = new Date();
      const inOneMinute = addMinutes(now, 1);

      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const oneMinuteLater = `${String(inOneMinute.getHours()).padStart(2, '0')}:${String(inOneMinute.getMinutes()).padStart(2, '0')}`;

      // Find medications that should be taken around this time
      const medsRes = await query(
        `SELECT 
         m.id as medication_id,
         m.user_id,
         m.name,
         m.dosage,
         m.unit,
         m.times_of_day,
         u.id as user_id_check
         FROM medications m
         JOIN users u ON m.user_id = u.id
         WHERE m.is_active = true 
         AND m.deleted_at IS NULL
         AND m.times_of_day IS NOT NULL`
      );

      for (const med of medsRes.rows) {
        const timesOfDay = Array.isArray(med.times_of_day)
          ? med.times_of_day
          : JSON.parse(med.times_of_day || '[]');

        // Check if any scheduled time is within the next minute
        for (const scheduledTime of timesOfDay) {
          if (scheduledTime >= currentTime && scheduledTime <= oneMinuteLater) {
            await ReminderService.sendMedicationReminder(
              med.user_id,
              med.medication_id,
              med.name,
              med.dosage,
              med.unit,
              scheduledTime
            );
          }
        }
      }

      // Check for missed doses (30+ minutes past due time)
      await ReminderService.markMissedDoses();
    } catch (error) {
      logger.error('Error checking for reminders:', error);
    }
  }

  /**
   * Send medication reminder to user
   */
  static async sendMedicationReminder(
    userId: string,
    medicationId: string,
    medicationName: string,
    dosage: string,
    unit: string,
    reminderTime: string
  ) {
    try {
      const reminderKey = `reminder:${medicationId}:${reminderTime}:${new Date().toDateString()}`;

      // Check if already sent today for this time
      const cached = await redisClient.get(reminderKey);
      if (cached) {
        return; // Already sent
      }

      // Log the reminder in database
      const reminderId = `reminder_${Date.now()}`;
      await query(
        `INSERT INTO medication_reminders (id, medication_id, user_id, scheduled_time, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [reminderId, medicationId, userId, reminderTime, 'pending']
      );

      // Cache the reminder (expires at midnight)
      const timeUntilMidnight = new Date();
      timeUntilMidnight.setHours(24, 0, 0, 0);
      const ttl = Math.floor((timeUntilMidnight.getTime() - Date.now()) / 1000);

      await redisClient.setEx(reminderKey, ttl, 'sent');

      // Prepare notification payload
      const notificationPayload = {
        title: `💊 Time to take your medication`,
        body: `${medicationName} ${dosage}${unit}`,
        medicationId,
        reminderTime,
        userId,
      };

      // Queue for FCM sending (if Firebase is configured)
      const queueKey = `fcm_queue:${userId}`;
      await redisClient.lPush(queueKey, JSON.stringify(notificationPayload));

      // Also send in-app notification (store in user's notification queue)
      const notificationId = `notif_${Date.now()}`;
      await query(
        `INSERT INTO notifications (id, user_id, type, title, message, status, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          notificationId,
          userId,
          'medication_reminder',
          notificationPayload.title,
          notificationPayload.body,
          'pending',
          JSON.stringify(notificationPayload),
        ]
      );

      logger.info(
        `Reminder sent for ${medicationName} to user ${userId} at ${reminderTime}`
      );
    } catch (error) {
      logger.error('Error sending medication reminder:', error);
    }
  }

  /**
   * Mark doses as missed if 30+ minutes past due
   */
  static async markMissedDoses() {
    try {
      const now = new Date();
      const thirtyMinutesAgo = addMinutes(now, -30);
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      // Find reminders that are pending and past due
      const pastDueReminders = await query(
        `SELECT id, medication_id, user_id, scheduled_time 
         FROM medication_reminders 
         WHERE status = 'pending' 
         AND DATE(created_at) = CURRENT_DATE
         AND scheduled_time <= $1`,
        [currentTime]
      );

      for (const reminder of pastDueReminders.rows) {
        // Check if user has acknowledged
        const ackRes = await query(
          `SELECT id FROM adherence_logs 
           WHERE medication_id = $1 
           AND user_id = $2 
           AND DATE(logged_at) = CURRENT_DATE`,
          [reminder.medication_id, reminder.user_id]
        );

        if (ackRes.rows.length === 0) {
          // No acknowledgment - mark as missed
          await query(
            `INSERT INTO adherence_logs (id, medication_id, user_id, status, logged_at)
             VALUES (gen_random_uuid(), $1, $2, $3, NOW())`,
            [reminder.medication_id, reminder.user_id, 'missed']
          );

          // Update reminder status
          await query(
            `UPDATE medication_reminders SET status = $1 WHERE id = $2`,
            ['missed', reminder.id]
          );

          // Notify caregiver if configured
          await ReminderService.notifyCaregiverOfMissedDose(
            reminder.user_id,
            reminder.medication_id
          );

          logger.info(
            `Marked dose as missed for medication ${reminder.medication_id}`
          );
        }
      }
    } catch (error) {
      logger.error('Error marking missed doses:', error);
    }
  }

  /**
   * Notify caregiver of missed medication dose
   */
  static async notifyCaregiverOfMissedDose(patientId: string, medicationId: string) {
    try {
      // Find caregiver linked to this patient
      const caregiverRes = await query(
        `SELECT caregiver_id FROM caregiver_relationships 
         WHERE patient_id = $1 AND active = true`,
        [patientId]
      );

      if (caregiverRes.rows.length === 0) {
        return; // No caregiver linked
      }

      const caregiverId = caregiverRes.rows[0].caregiver_id;

      // Get medication details
      const medRes = await query(
        `SELECT name, dosage, unit FROM medications WHERE id = $1`,
        [medicationId]
      );

      if (medRes.rows.length === 0) return;

      const med = medRes.rows[0];

      // Create alert in caregiver_alerts table
      await query(
        `INSERT INTO caregiver_alerts (id, patient_id, caregiver_id, alert_type, message, is_read)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, false)`,
        [
          patientId,
          caregiverId,
          'missed_dose',
          `Patient missed dose of ${med.name} ${med.dosage}${med.unit}`,
        ]
      );

      logger.info(`Caregiver alerted of missed dose`);
    } catch (error) {
      logger.error('Error notifying caregiver:', error);
    }
  }

  /**
   * Acknowledge dose taken by user
   */
  static async acknowledgeDoseTaken(userId: string, medicationId: string) {
    try {
      // Log adherence
      await query(
        `INSERT INTO adherence_logs (id, medication_id, user_id, status, logged_at)
         VALUES (gen_random_uuid(), $1, $2, $3, NOW())`,
        [medicationId, userId, 'taken']
      );

      // Update reminder status if exists
      const reminderRes = await query(
        `SELECT id FROM medication_reminders 
         WHERE medication_id = $1 
         AND user_id = $2 
         AND DATE(created_at) = CURRENT_DATE
         AND status IN ('pending', 'missed')
         LIMIT 1`,
        [medicationId, userId]
      );

      if (reminderRes.rows.length > 0) {
        await query(
          `UPDATE medication_reminders SET status = $1 WHERE id = $2`,
          ['acknowledged', reminderRes.rows[0].id]
        );
      }

      // Calculate streak
      await ReminderService.updateMedicationStreak(userId);

      logger.info(`Dose acknowledged for user ${userId} - medication ${medicationId}`);
    } catch (error) {
      logger.error('Error acknowledging dose:', error);
    }
  }

  /**
   * Calculate user's medication adherence streak
   */
  static async updateMedicationStreak(userId: string) {
    try {
      const result = await query(
        `WITH consecutive_days AS (
           SELECT 
             DATE(logged_at) as dose_date,
             ROW_NUMBER() OVER (ORDER BY DATE(logged_at)) as rn
           FROM adherence_logs
           WHERE user_id = $1 
           AND status = 'taken'
           GROUP BY DATE(logged_at)
           ORDER BY dose_date DESC
         )
         SELECT COUNT(*) as streak
         FROM consecutive_days
         WHERE dose_date = CURRENT_DATE - (rn - 1) * INTERVAL '1 day'`,
        [userId]
      );

      const streak = result.rows[0]?.streak || 0;

      // Store in Redis cache
      if (redisClient) {
        await redisClient.setEx(`streak:${userId}`, 86400, streak.toString());
      }

      return streak;
    } catch (error) {
      logger.error('Error updating streak:', error);
      return 0;
    }
  }

  /**
   * Get user's current streak
   */
  static async getStreak(userId: string): Promise<number> {
    try {
      // Try cache first
      if (redisClient) {
        const cached = await redisClient.get(`streak:${userId}`);
        if (cached) {
          return parseInt(cached);
        }
      }

      // Calculate from DB
      return await ReminderService.updateMedicationStreak(userId);
    } catch (error) {
      logger.error('Error getting streak:', error);
      return 0;
    }
  }

  /**
   * Snooze a reminder
   */
  static async snoozeReminder(
    userId: string,
    medicationId: string,
    snoozeMinutes: number = 30
  ) {
    try {
      const snoozedTime = addMinutes(new Date(), snoozeMinutes);
      const timeStr = `${String(snoozedTime.getHours()).padStart(2, '0')}:${String(snoozedTime.getMinutes()).padStart(2, '0')}`;

      // Log snooze
      await query(
        `INSERT INTO adherence_logs (id, medication_id, user_id, status, logged_at)
         VALUES (gen_random_uuid(), $1, $2, $3, NOW())`,
        [medicationId, userId, 'snoozed']
      );

      // Reschedule reminder
      await query(
        `INSERT INTO medication_reminders (id, medication_id, user_id, scheduled_time, status)
         VALUES (gen_random_uuid(), $1, $2, $3, $4)`,
        [medicationId, userId, timeStr, 'snoozed']
      );

      logger.info(
        `Reminder snoozed for user ${userId} until ${timeStr}`
      );
    } catch (error) {
      logger.error('Error snoozing reminder:', error);
    }
  }
}

export default ReminderService;
