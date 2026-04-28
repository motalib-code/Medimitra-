import admin from 'firebase-admin';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  color?: string;
  clickAction?: string;
  data?: Record<string, string>;
}

export class FCMService {
  static initialized = false;

  /**
   * Initialize Firebase Admin SDK
   */
  static initialize() {
    try {
      if (!process.env.FIREBASE_PROJECT_ID) {
        logger.warn('Firebase not configured - FCM notifications disabled');
        return false;
      }

      const serviceAccountKey = {
        type: 'service_account',
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: process.env.FIREBASE_CERT_URL,
      };

      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccountKey as any),
          databaseURL: process.env.FIREBASE_DATABASE_URL,
        });
      }

      FCMService.initialized = true;
      logger.info('Firebase Admin SDK initialized successfully');
      return true;
    } catch (error) {
      logger.error('Failed to initialize Firebase Admin SDK:', error);
      return false;
    }
  }

  /**
   * Subscribe device to notifications
   */
  static async subscribeDevice(userId: string, fcmToken: string, deviceName?: string) {
    try {
      if (!FCMService.initialized) {
        logger.warn('FCM not initialized - subscription skipped');
        return false;
      }

      // Store token in database
      const existingRes = await query(
        `SELECT id FROM fcm_tokens WHERE user_id = $1 AND token = $2`,
        [userId, fcmToken]
      );

      if (existingRes.rows.length === 0) {
        await query(
          `INSERT INTO fcm_tokens (id, user_id, token, device_name)
           VALUES (gen_random_uuid(), $1, $2, $3)
           ON CONFLICT DO NOTHING`,
          [userId, fcmToken, deviceName || 'Unknown Device']
        );

        logger.info(`Device subscribed for user ${userId}`);
      }

      return true;
    } catch (error) {
      logger.error('Error subscribing device:', error);
      return false;
    }
  }

  /**
   * Send notification to user
   */
  static async sendToUser(
    userId: string,
    payload: NotificationPayload
  ): Promise<boolean> {
    try {
      if (!FCMService.initialized) {
        logger.warn('FCM not initialized - notification skipped');
        return false;
      }

      // Get all user's device tokens
      const tokensRes = await query(
        `SELECT token FROM fcm_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
        [userId]
      );

      if (tokensRes.rows.length === 0) {
        logger.warn(`No FCM tokens found for user ${userId}`);
        return false;
      }

      const tokens = tokensRes.rows.map((row) => row.token);
      const message = {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || 'https://medimitra.app/logo.png',
        },
        data: {
          ...(payload.data || {}),
          userId,
          timestamp: new Date().toISOString(),
        },
        webpush: {
          notification: {
            title: payload.title,
            body: payload.body,
            icon: payload.icon || 'https://medimitra.app/logo.png',
            badge: payload.badge || 'https://medimitra.app/badge.png',
            tag: payload.tag || 'default',
            requireInteraction: false,
            actions: [
              {
                action: 'open',
                title: 'Open App',
              },
              {
                action: 'dismiss',
                title: 'Dismiss',
              },
            ],
          },
          data: payload.data || {},
        },
        android: {
          notification: {
            title: payload.title,
            body: payload.body,
            icon: payload.icon || 'ic_notification',
            color: payload.color || '#14b8a6',
            tag: payload.tag || 'default',
            clickAction: payload.clickAction || 'FLUTTER_NOTIFICATION_CLICK',
          },
          data: payload.data || {},
        },
        apns: {
          headers: {
            'apns-priority': '10',
          },
          payload: {
            aps: {
              alert: {
                title: payload.title,
                body: payload.body,
              },
              sound: 'default',
              badge: 1,
              'mutable-content': true,
            },
          },
          fcmOptions: {
            image: payload.icon || 'https://medimitra.app/logo.png',
          },
        },
      };

      // Send to multiple devices
      const response = await admin.messaging().sendMulticast(message as any);

      logger.info(
        `Notification sent: ${response.successCount} successful, ${response.failureCount} failed`
      );

      // Clean up failed tokens
      if (response.failureCount > 0) {
        const failedTokens = response.responses
          .map((resp, idx) => (resp.error ? tokens[idx] : null))
          .filter((token) => token !== null);

        for (const token of failedTokens) {
          await query(
            `DELETE FROM fcm_tokens WHERE token = $1`,
            [token]
          );
        }
      }

      return response.successCount > 0;
    } catch (error) {
      logger.error('Error sending FCM notification:', error);
      return false;
    }
  }

  /**
   * Send medication reminder notification
   */
  static async sendMedicationReminder(
    userId: string,
    medicationName: string,
    dosage: string,
    unit: string,
    reminderTime: string
  ) {
    const payload: NotificationPayload = {
      title: `💊 Time for your medication`,
      body: `${medicationName} ${dosage}${unit}`,
      tag: `medication-${medicationName}`,
      data: {
        type: 'medication_reminder',
        medicationName,
        dosage,
        unit,
        reminderTime,
        action: 'open_medications',
      },
    };

    return FCMService.sendToUser(userId, payload);
  }

  /**
   * Send crisis alert notification to caregiver
   */
  static async sendCrisisAlert(
    caregiverId: string,
    patientName: string,
    crisisLevel: number,
    message: string
  ) {
    const levelName = crisisLevel === 4 ? 'CRITICAL' : crisisLevel === 3 ? 'HIGH' : 'MEDIUM';
    const emoji = crisisLevel === 4 ? '🚨' : crisisLevel === 3 ? '⚠️' : '⚡';

    const payload: NotificationPayload = {
      title: `${emoji} ${levelName} ALERT - ${patientName}`,
      body: message.substring(0, 150),
      color: crisisLevel === 4 ? '#dc2626' : crisisLevel === 3 ? '#ea580c' : '#eab308',
      tag: `crisis-${Date.now()}`,
      data: {
        type: 'crisis_alert',
        crisisLevel: crisisLevel.toString(),
        message,
        action: 'open_patient_dashboard',
      },
    };

    return FCMService.sendToUser(caregiverId, payload);
  }

  /**
   * Send health update summary notification
   */
  static async sendHealthSummary(
    userId: string,
    summary: {
      adherenceRate: number;
      avgMood: number;
      pendingReminders: number;
      missedDoses: number;
    }
  ) {
    const moodEmoji =
      summary.avgMood >= 4 ? '😄' : summary.avgMood >= 3 ? '🙂' : summary.avgMood >= 2 ? '😟' : '😢';

    const payload: NotificationPayload = {
      title: `${moodEmoji} Your Daily Health Summary`,
      body: `Adherence: ${summary.adherenceRate}% | Pending: ${summary.pendingReminders} reminders`,
      tag: 'daily-summary',
      data: {
        type: 'health_summary',
        adherenceRate: summary.adherenceRate.toString(),
        avgMood: summary.avgMood.toString(),
        action: 'open_dashboard',
      },
    };

    return FCMService.sendToUser(userId, payload);
  }

  /**
   * Send missed dose alert to caregiver
   */
  static async sendMissedDoseAlert(
    caregiverId: string,
    patientName: string,
    medicationName: string,
    dosage: string,
    unit: string
  ) {
    const payload: NotificationPayload = {
      title: `💊 Missed Dose - ${patientName}`,
      body: `${medicationName} ${dosage}${unit} was not taken`,
      tag: `missed-dose-${medicationName}`,
      color: '#f59e0b',
      data: {
        type: 'missed_dose_alert',
        medicationName,
        patientName,
        action: 'open_patient_adherence',
      },
    };

    return FCMService.sendToUser(caregiverId, payload);
  }

  /**
   * Send mood check-in reminder
   */
  static async sendMoodCheckInReminder(userId: string) {
    const payload: NotificationPayload = {
      title: `🧠 How are you feeling today?`,
      body: 'Take a moment to check in with your emotional wellness',
      tag: 'mood-checkin',
      data: {
        type: 'mood_checkin_reminder',
        action: 'open_mood_page',
      },
    };

    return FCMService.sendToUser(userId, payload);
  }

  /**
   * Unsubscribe device from notifications
   */
  static async unsubscribeDevice(fcmToken: string) {
    try {
      await query(
        `DELETE FROM fcm_tokens WHERE token = $1`,
        [fcmToken]
      );

      logger.info('Device unsubscribed from FCM');
      return true;
    } catch (error) {
      logger.error('Error unsubscribing device:', error);
      return false;
    }
  }

  /**
   * Get user's subscribed devices
   */
  static async getUserDevices(userId: string) {
    try {
      const res = await query(
        `SELECT id, device_name, created_at FROM fcm_tokens WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId]
      );

      return res.rows;
    } catch (error) {
      logger.error('Error fetching user devices:', error);
      return [];
    }
  }
}

export default FCMService;
