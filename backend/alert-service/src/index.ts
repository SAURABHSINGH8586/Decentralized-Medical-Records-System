import express from 'express';
import cors from 'cors';
import { getEnv, validateEnv, createLogger } from '@trackit/shared';
import { connectDatabase, disconnectDatabase } from './config/database';
import { disconnectRedis } from './config/redis';
import { disconnectKafka } from './config/kafka';
import { startTelemetryConsumer } from './events/telemetry-consumer';
import alertRoutes from './routes/alert.routes';
import { errorHandler } from './middleware/error-handler';

const logger = createLogger('alert-service');

async function bootstrap() {
  try {
    validateEnv();
    const env = getEnv();

    await connectDatabase();

    // Start Kafka consumer
    await startTelemetryConsumer();

    const app = express();

    app.use(cors());
    app.use(express.json());

    app.use('/alerts', alertRoutes);

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', service: 'alert-service' });
    });

    app.use(errorHandler);

    const server = app.listen(env.PORT, () => {
      logger.info(`Alert service listening on port ${env.PORT}`);
    });

    const gracefulShutdown = async () => {
      logger.info('Shutting down gracefully...');
      server.close(async () => {
        await disconnectKafka();
        await disconnectRedis();
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start alert service', { error });
    process.exit(1);
  }
}

bootstrap();
