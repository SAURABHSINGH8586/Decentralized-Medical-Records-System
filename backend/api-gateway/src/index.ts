import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { getEnv, validateEnv, createLogger } from '@trackit/shared';
import { disconnectRedis } from './config/redis';
import { startKafkaConsumers, disconnectKafkaConsumer } from './config/kafka';
import { setupSocketIO } from './socket/socket-handler';
import proxyRoutes from './routes/proxy';
import { errorHandler } from './middleware/error-handler';

const logger = createLogger('api-gateway');

async function bootstrap() {
  try {
    validateEnv();
    const env = getEnv();

    const app = express();
    const httpServer = createServer(app);
    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
      transports: ['websocket', 'polling'],
    });

    // Setup Socket.IO
    setupSocketIO(io);

    // Start Kafka consumers for WebSocket broadcasting
    await startKafkaConsumers(io);

    app.use(helmet());
    app.use(cors());
    app.use(express.json());

    app.use('/api', proxyRoutes);

    app.get('/health', (req, res) => {
      res.json({ status: 'ok', service: 'api-gateway' });
    });

    app.use(errorHandler);

    const server = httpServer.listen(env.PORT, () => {
      logger.info(`API Gateway listening on port ${env.PORT}`);
    });

    const gracefulShutdown = async () => {
      logger.info('Shutting down gracefully...');
      server.close(async () => {
        await disconnectKafkaConsumer();
        await disconnectRedis();
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start API gateway', { error });
    process.exit(1);
  }
}

bootstrap();
