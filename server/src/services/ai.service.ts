import Anthropic from '@anthropic-ai/sdk';
import { query } from '../config/database.js';
import { MASTER_SYSTEM_PROMPT, EMERGENCY_RESPONSE, CRISIS_RESPONSE_TIER3, CRISIS_RESPONSE_TIER2, CRISIS_RESPONSE_TIER1 } from '../prompts/systemPrompts.js';
import { detectCrisisLevel, isEmergency } from '../utils/keywords.js';
import logger from '../utils/logger.js';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function getUserProfileForAI(userId: string) {
  const result = await query(
    `SELECT id, first_name, age, conditions, 
            (SELECT array_agg(name) FROM medications WHERE user_id = $1 AND is_active = true) as medication_names,
            caregiver_id, last_mood_score
     FROM users WHERE id = $1`,
    [userId]
  );

  const user = result.rows[0];
  if (!user) return null;

  return {
    id: user.id,
    firstName: user.first_name,
    age: user.age,
    conditions: user.conditions || [],
    medications: (user.medication_names || []).map((name: string) => ({ name })),
    caregiverId: user.caregiver_id,
    lastMoodScore: user.last_mood_score,
  };
}

export async function getChatHistory(sessionId: string, limit: number = 10) {
  const result = await query(
    `SELECT role, content FROM chat_messages 
     WHERE session_id = $1 
     ORDER BY created_at DESC 
     LIMIT $2`,
    [sessionId, limit]
  );

  return result.rows.reverse().map((row) => ({
    role: row.role as 'user' | 'assistant',
    content: row.content,
  }));
}

export async function processMessage(userId: string, sessionId: string, userMessage: string) {
  try {
    // Check for emergency keywords
    if (isEmergency(userMessage)) {
      logger.warn(`Emergency detected for user ${userId}: ${userMessage}`);

      // Save user message
      await query(
        `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, sessionId, 'user', userMessage, 4]
      );

      // Save emergency response
      await query(
        `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, sessionId, 'assistant', EMERGENCY_RESPONSE, 4]
      );

      return {
        response: EMERGENCY_RESPONSE,
        crisisFlag: 4,
        emergency: true,
      };
    }

    // Check for crisis keywords
    const crisisLevel = detectCrisisLevel(userMessage);
    let crisisResponse = null;

    if (crisisLevel === 3) {
      crisisResponse = CRISIS_RESPONSE_TIER3;
      logger.warn(`Crisis Tier 3 detected for user ${userId}`);
    } else if (crisisLevel === 2) {
      crisisResponse = CRISIS_RESPONSE_TIER2;
      logger.warn(`Crisis Tier 2 detected for user ${userId}`);
    } else if (crisisLevel === 1) {
      crisisResponse = CRISIS_RESPONSE_TIER1;
      logger.info(`Crisis Tier 1 detected for user ${userId}`);
    }

    if (crisisResponse) {
      // Save user message
      await query(
        `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, sessionId, 'user', userMessage, crisisLevel]
      );

      // Save crisis response
      await query(
        `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, sessionId, 'assistant', crisisResponse, crisisLevel]
      );

      // Notify caregiver if tier 2 or 3
      if (crisisLevel >= 2) {
        const userResult = await query(`SELECT caregiver_id FROM users WHERE id = $1`, [userId]);
        if (userResult.rows[0]?.caregiver_id) {
          await query(
            `INSERT INTO caregiver_alerts (caregiver_id, patient_id, alert_type, message)
             VALUES ($1, $2, $3, $4)`,
            [
              userResult.rows[0].caregiver_id,
              userId,
              'crisis',
              `Crisis alert from patient. Tier: ${crisisLevel}. Message: ${userMessage.substring(0, 100)}`,
            ]
          );
        }
      }

      return {
        response: crisisResponse,
        crisisFlag: crisisLevel,
        emergency: false,
      };
    }

    // Normal chat processing
    const userProfile = await getUserProfileForAI(userId);
    if (!userProfile) {
      throw new Error('User not found');
    }

    const chatHistory = await getChatHistory(sessionId);

    const messages = [
      ...chatHistory,
      { role: 'user' as const, content: userMessage },
    ];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: MASTER_SYSTEM_PROMPT(userProfile),
      messages: messages as any,
    });

    const aiMessage = response.content[0].type === 'text' ? response.content[0].text : '';

    // Append medical disclaimer if it's health information
    const enhancedMessage = aiMessage.includes('medication') || aiMessage.includes('symptom') || aiMessage.includes('doctor')
      ? `${aiMessage}\n\n**Remember:** MediMitra provides general health information only. Always consult your doctor for medical decisions.`
      : aiMessage;

    // Save messages
    await query(
      `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, sessionId, 'user', userMessage, 0]
    );

    await query(
      `INSERT INTO chat_messages (user_id, session_id, role, content, crisis_flag)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, sessionId, 'assistant', enhancedMessage, 0]
    );

    logger.info(`Chat message processed for user ${userId}`);

    return {
      response: enhancedMessage,
      crisisFlag: 0,
      emergency: false,
    };
  } catch (error) {
    logger.error('Failed to process message:', error);
    throw error;
  }
}

export default {
  getUserProfileForAI,
  getChatHistory,
  processMessage,
};
