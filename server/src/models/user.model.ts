import { query } from '../config/database.js';

export async function createUser(email: string, passwordHash: string, firstName: string, lastName: string | null, role: string) {
  const result = await query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, email, first_name, last_name, role, onboarding_complete, created_at`,
    [email, passwordHash, firstName, lastName, role]
  );
  return result.rows[0];
}

export async function getUserById(id: string) {
  const result = await query(
    `SELECT id, email, first_name, last_name, age, role, conditions, 
            wake_time, sleep_time, font_size_preference, mfa_enabled, 
            caregiver_id, last_mood_score, onboarding_complete, created_at, updated_at
     FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function getUserByEmail(email: string) {
  const result = await query(
    `SELECT id, email, password_hash, first_name, last_name, age, role, 
            conditions, mfa_enabled, mfa_secret, caregiver_id, onboarding_complete
     FROM users WHERE email = $1`,
    [email]
  );
  return result.rows[0];
}

export async function updateUserProfile(userId: string, updates: Record<string, any>) {
  const allowedFields = ['first_name', 'last_name', 'age', 'conditions', 'wake_time', 'sleep_time', 'font_size_preference', 'caregiver_id'];
  const updateFields = Object.keys(updates)
    .filter((key) => allowedFields.includes(key))
    .map((key, index) => `${key} = $${index + 1}`)
    .join(', ');

  if (!updateFields) return null;

  const values = Object.keys(updates)
    .filter((key) => allowedFields.includes(key))
    .map((key) => updates[key]);

  const result = await query(
    `UPDATE users SET ${updateFields}, updated_at = NOW() WHERE id = $${values.length + 1} RETURNING *`,
    [...values, userId]
  );
  return result.rows[0];
}

export async function completeOnboarding(userId: string) {
  const result = await query(
    `UPDATE users SET onboarding_complete = true, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [userId]
  );
  return result.rows[0];
}

export async function enableMFA(userId: string, secret: string) {
  const result = await query(
    `UPDATE users SET mfa_enabled = true, mfa_secret = $2, updated_at = NOW() WHERE id = $1 RETURNING id, email, mfa_enabled`,
    [userId, secret]
  );
  return result.rows[0];
}

export async function getMFASecret(userId: string) {
  const result = await query(`SELECT mfa_secret FROM users WHERE id = $1`, [userId]);
  return result.rows[0]?.mfa_secret;
}

export default {
  createUser,
  getUserById,
  getUserByEmail,
  updateUserProfile,
  completeOnboarding,
  enableMFA,
  getMFASecret,
};
