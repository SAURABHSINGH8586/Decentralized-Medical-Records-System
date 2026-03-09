import winston from 'winston';
import { getEnv } from '../config/env';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, service, ...meta }) => {
  const serviceTag = service ? `[${service}]` : '';
  const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
  return `${timestamp} ${serviceTag} ${level}: ${message} ${metaStr}`;
});

export function createLogger(serviceName: string): winston.Logger {
  const env = getEnv();
  
  return winston.createLogger({
    level: env.LOG_LEVEL,
    format: combine(
      errors({ stack: true }),
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      colorize(),
      logFormat
    ),
    defaultMeta: { service: serviceName },
    transports: [
      new winston.transports.Console({
        handleExceptions: true,
        handleRejections: true,
      }),
    ],
  });
}
