import express from 'express';
import cors from 'cors';
import { getEnv, validateEnv, createLogger } from '@trackit/shared';
import { connectDatabase, disconnectDatabase } from './config/database';
import vehicleRoutes from './routes/vehicle.routes';
import { errorHandler } from './middleware/error-handler';

const logger = createLogger('vehicle-service');

async function bootstrap() {
  try {
    validateEnv();
    const env = getEnv();

    await connectDatabase();

    const app = express();

    app.use(cors());
    app.use(express.json());

    app.use('/vehicles', vehicleRoutes);

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', service: 'vehicle-service' });
    });

    app.use(errorHandler);

    const server = app.listen(env.PORT, () => {
      logger.info(`Vehicle service listening on port ${env.PORT}`);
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
    logger.error('Failed to start vehicle service', { error });
    process.exit(1);
  }
}

bootstrap();
