import { query } from '../config/database.js';
import logger from '../utils/logger.js';

export async function initializeDatabase() {
  try {
    logger.info('Initializing database schema...');

    // Users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100),
        age INTEGER,
        role VARCHAR(20) DEFAULT 'patient',
        conditions TEXT[],
        wake_time TIME DEFAULT '07:00',
        sleep_time TIME DEFAULT '22:00',
        font_size_preference INTEGER DEFAULT 16,
        mfa_enabled BOOLEAN DEFAULT false,
        mfa_secret VARCHAR(255),
        caregiver_id UUID REFERENCES users(id),
        last_mood_score INTEGER,
        last_mood_date DATE,
        onboarding_complete BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    `);

    // Medications table
    await query(`
      CREATE TABLE IF NOT EXISTS medications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        dosage VARCHAR(100) NOT NULL,
        unit VARCHAR(50) NOT NULL,
        frequency VARCHAR(100) NOT NULL,
        times_of_day TEXT[],
        start_date DATE NOT NULL,
        end_date DATE,
        notes TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_medications_user_id ON medications(user_id);
      CREATE INDEX IF NOT EXISTS idx_medications_active ON medications(is_active);
    `);

    // Adherence logs table
    await query(`
      CREATE TABLE IF NOT EXISTS adherence_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        medication_id UUID REFERENCES medications(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        scheduled_time TIMESTAMP NOT NULL,
        taken_at TIMESTAMP,
        status VARCHAR(20) NOT NULL,
        snoozed_until TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_adherence_user_id ON adherence_logs(user_id);
      CREATE INDEX IF NOT EXISTS idx_adherence_medication_id ON adherence_logs(medication_id);
      CREATE INDEX IF NOT EXISTS idx_adherence_status ON adherence_logs(status);
    `);

    // Routine reminders table
    await query(`
      CREATE TABLE IF NOT EXISTS routine_reminders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(100) NOT NULL,
        label VARCHAR(255) NOT NULL,
        frequency VARCHAR(100) NOT NULL,
        times_of_day TEXT[],
        days_of_week INTEGER[],
        notes TEXT,
        is_paused BOOLEAN DEFAULT false,
        paused_until TIMESTAMP,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_routines_user_id ON routine_reminders(user_id);
    `);

    // Symptom logs table
    await query(`
      CREATE TABLE IF NOT EXISTS symptom_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        symptoms JSONB NOT NULL,
        notes TEXT,
        mood_at_log INTEGER,
        logged_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_id ON symptom_logs(user_id);
    `);

    // Mood logs table
    await query(`
      CREATE TABLE IF NOT EXISTS mood_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        score INTEGER NOT NULL CHECK (score >= 1 AND score <= 5),
        note TEXT,
        ai_response TEXT,
        logged_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_mood_logs_user_id ON mood_logs(user_id);
    `);

    // Chat messages table
    await query(`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        session_id VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        crisis_flag INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
      CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
    `);

    // Caregiver alerts table
    await query(`
      CREATE TABLE IF NOT EXISTS caregiver_alerts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        caregiver_id UUID REFERENCES users(id),
        patient_id UUID REFERENCES users(id),
        alert_type VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_alerts_caregiver_id ON caregiver_alerts(caregiver_id);
      CREATE INDEX IF NOT EXISTS idx_alerts_patient_id ON caregiver_alerts(patient_id);
    `);

    // FCM device tokens table
    await query(`
      CREATE TABLE IF NOT EXISTS fcm_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(500) NOT NULL UNIQUE,
        device_name VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_fcm_tokens_user_id ON fcm_tokens(user_id);
    `);

    // Medication reminders table
    await query(`
      CREATE TABLE IF NOT EXISTS medication_reminders (
        id VARCHAR(100) PRIMARY KEY,
        medication_id UUID REFERENCES medications(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        scheduled_time VARCHAR(5) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_med_reminders_user_id ON medication_reminders(user_id);
      CREATE INDEX IF NOT EXISTS idx_med_reminders_status ON medication_reminders(status);
    `);

    // Notifications table
    await query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(100) PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
    `);

    // Caregiver relationships table (if not exists from caregiver routes)
    await query(`
      CREATE TABLE IF NOT EXISTS caregiver_relationships (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        caregiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_caregiver_relationships_caregiver_id ON caregiver_relationships(caregiver_id);
      CREATE INDEX IF NOT EXISTS idx_caregiver_relationships_patient_id ON caregiver_relationships(patient_id);
    `);

    logger.info('Database schema initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
}

export default initializeDatabase;
