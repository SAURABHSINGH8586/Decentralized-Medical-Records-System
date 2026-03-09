import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import { getEnv } from '@trackit/shared';

const redis = getRedisClient();

export const authRateLimiter = rateLimit({
  store: new RedisStore({
    client: redis as any,
    prefix: 'rl:auth:',
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later.',
});

export const telemetryRateLimiter = rateLimit({
  store: new RedisStore({
    client: redis as any,
    prefix: 'rl:telemetry:',
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  message: 'Too many telemetry requests, please slow down.',
});

export const generalRateLimiter = rateLimit({
  store: new RedisStore({
    client: redis as any,
    prefix: 'rl:general:',
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
});
