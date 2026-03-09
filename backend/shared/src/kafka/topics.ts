export const KAFKA_TOPICS = {
  TELEMETRY_RAW: 'telemetry.raw',
  ALERTS_EVENTS: 'alerts.events',
} as const;

export interface TelemetryEvent {
  vehicleId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  speed: number;
  engineStatus: 'ON' | 'OFF';
  heading?: number;
  timestamp: string;
}

export interface AlertEvent {
  alertId: string;
  vehicleId: string;
  geofenceId?: string;
  type: 'GEOFENCE_EXIT' | 'GEOFENCE_ENTER' | 'SPEED_LIMIT' | 'ENGINE_OFF';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
  timestamp: string;
}
