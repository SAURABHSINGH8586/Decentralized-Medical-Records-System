import express from 'express';
import cors from 'cors';
import { getEnv, validateEnv, createLogger } from '@trackit/shared';
import { connectDatabase, disconnectDatabase } from './config/database';
import { disconnectRedis } from './config/redis';
import { disconnectKafkaProducer } from './config/kafka';
import telemetryRoutes from './routes/telemetry.routes';
import { errorHandler } from './middleware/error-handler';

const logger = createLogger('telemetry-service');

async function bootstrap() {
  try {
    validateEnv();
    const env = getEnv();

    await connectDatabase();

    const app = express();

    app.use(cors());
    app.use(express.json());

    app.use('/telemetry', telemetryRoutes);

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', service: 'telemetry-service' });
    });

    app.use(errorHandler);

    const server = app.listen(env.PORT, () => {
      logger.info(`Telemetry service listening on port ${env.PORT}`);
    });

    const gracefulShutdown = async () => {
      logger.info('Shutting down gracefully...');
      server.close(async () => {
        await disconnectKafkaProducer();
        await disconnectRedis();
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start telemetry service', { error });
    process.exit(1);
  }
}

bootstrap();
