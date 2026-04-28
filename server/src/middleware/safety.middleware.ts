import { Response, NextFunction } from 'express';
import { EMERGENCY_KEYWORDS, CRISIS_KEYWORDS_TIER3 } from '../utils/keywords.js';

interface SafetyRequest {
  body?: any;
}

export const safetyMiddleware = (req: SafetyRequest, res: Response, next: NextFunction) => {
  // Check for harmful content in chat messages
  const message = req.body?.message || req.body?.content || '';

  if (typeof message === 'string') {
    const lowerMessage = message.toLowerCase();

    // Flag for emergency
    for (const keyword of EMERGENCY_KEYWORDS) {
      if (lowerMessage.includes(keyword.toLowerCase())) {
        (req as any).emergencyDetected = true;
        break;
      }
    }

    // Flag for crisis
    for (const keyword of CRISIS_KEYWORDS_TIER3) {
      if (lowerMessage.includes(keyword.toLowerCase())) {
        (req as any).crisisDetected = true;
        break;
      }
    }
  }

  next();
};

export default safetyMiddleware;
