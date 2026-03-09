import { getEnv } from '@trackit/shared';

const env = getEnv();

export const SERVICE_URLS = {
  AUTH: process.env.AUTH_SERVICE_URL || 'http://auth-service:3001',
  VEHICLE: process.env.VEHICLE_SERVICE_URL || 'http://vehicle-service:3002',
  TELEMETRY: process.env.TELEMETRY_SERVICE_URL || 'http://telemetry-service:3003',
  ALERT: process.env.ALERT_SERVICE_URL || 'http://alert-service:3004',
};
