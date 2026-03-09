import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { SERVICE_URLS } from '../config/services';
import { authenticateJWT, requireRole } from '../middleware/auth';
import { authRateLimiter, telemetryRateLimiter, generalRateLimiter } from '../middleware/rate-limit';

const router = Router();

// Auth routes (no auth required, but rate limited)
router.use('/auth/login', authRateLimiter);
router.use('/auth/register', authRateLimiter);
router.use(
  '/auth',
  createProxyMiddleware({
    target: SERVICE_URLS.AUTH,
    changeOrigin: true,
    pathRewrite: {
      '^/api/auth': '/auth',
    },
  })
);

// Vehicle routes (auth required)
router.use('/vehicles', authenticateJWT, generalRateLimiter);
router.use(
  '/vehicles',
  createProxyMiddleware({
    target: SERVICE_URLS.VEHICLE,
    changeOrigin: true,
    pathRewrite: {
      '^/api/vehicles': '/vehicles',
    },
  })
);

// Telemetry routes (auth required, rate limited)
router.use('/telemetry', authenticateJWT, telemetryRateLimiter);
router.use(
  '/telemetry',
  createProxyMiddleware({
    target: SERVICE_URLS.TELEMETRY,
    changeOrigin: true,
    pathRewrite: {
      '^/api/telemetry': '/telemetry',
    },
  })
);

// Alert routes (auth required)
router.use('/alerts', authenticateJWT, generalRateLimiter);
router.use(
  '/alerts',
  createProxyMiddleware({
    target: SERVICE_URLS.ALERT,
    changeOrigin: true,
    pathRewrite: {
      '^/api/alerts': '/alerts',
    },
  })
);

export default router;
