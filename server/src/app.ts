import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import chatRoutes from './routes/chat.routes.js';
import medicationRoutes from './routes/medication.routes.js';
import adherenceRoutes from './routes/adherence.routes.js';
import symptomRoutes from './routes/symptom.routes.js';
import moodRoutes from './routes/mood.routes.js';
import routineRoutes from './routes/routine.routes.js';
import caregiverRoutes from './routes/caregiver.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import { initializeDatabase } from './config/migrations.js';
import { connectRedis, redisClient } from './config/redis.js';
import ReminderService from './services/reminder.service.js';
import FCMService from './services/fcm.service.js';
import logger from './utils/logger.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(apiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/adherence', adherenceRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/caregiver', caregiverRoutes);
app.use('/api/notifications', notificationsRoutes);

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
});

// Initialize and start
async function start() {
  try {
    logger.info('Initializing database...');
    await initializeDatabase();

    logger.info('Connecting to Redis...');
    const redis = await connectRedis();

    logger.info('Starting reminder scheduler...');
    ReminderService.initialize(redis);

    logger.info('Initializing Firebase Cloud Messaging...');
    FCMService.initialize();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      logger.info(`MediMitra Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

export default app;
