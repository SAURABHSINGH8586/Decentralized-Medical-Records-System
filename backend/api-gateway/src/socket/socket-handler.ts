import { Server as SocketIOServer } from 'socket.io';
import { verifyToken, extractTokenFromHeader, JWTPayload } from '@trackit/shared';
import { createLogger } from '@trackit/shared';

const logger = createLogger('api-gateway');

export function setupSocketIO(io: SocketIOServer) {
  const adminNamespace = io.of('/admin');

  adminNamespace.use(async (socket, next) => {
    try {
      const token = extractTokenFromHeader(socket.handshake.auth?.token || socket.handshake.headers.authorization);
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const payload: JWTPayload = verifyToken(token);
      
      if (payload.role !== 'ADMIN') {
        return next(new Error('Authentication error: Admin access required'));
      }

      socket.data.user = payload;
      next();
    } catch (error: any) {
      logger.warn('Socket authentication failed', { error: error.message });
      next(new Error('Authentication error: Invalid token'));
    }
  });

  adminNamespace.on('connection', (socket) => {
    const user = socket.data.user as JWTPayload;
    logger.info(`Admin connected: ${user.email} (${socket.id})`);

    socket.join('admin');

    socket.on('disconnect', () => {
      logger.info(`Admin disconnected: ${user.email} (${socket.id})`);
    });
  });

  logger.info('Socket.IO admin namespace configured');
}
