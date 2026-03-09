import express from 'express';
import cors from 'cors';
import { getEnv, validateEnv, createLogger } from '@trackit/shared';
import { connectDatabase, disconnectDatabase } from './config/database';
import authRoutes from './routes/auth.routes';
import { errorHandler } from './middleware/error-handler';

const logger = createLogger('auth-service');

async function bootstrap() {
  try {
    validateEnv();
    const env = getEnv();

    await connectDatabase();

    const app = express();

    app.use(cors());
    app.use(express.json());

    app.use('/auth', authRoutes);

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', service: 'auth-service' });
    });

    app.use(errorHandler);

    const server = app.listen(env.PORT, () => {
      logger.info(`Auth service listening on port ${env.PORT}`);
    });

    const gracefulShutdown = async () => {
      logger.info('Shutting down gracefully...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start auth service', { error });
    process.exit(1);
  }
}

bootstrap();
