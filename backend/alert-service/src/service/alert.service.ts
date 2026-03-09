import { prisma } from '../config/database';
import { getRedisClient } from '../config/redis';
import { publishAlertEvent } from '../config/kafka';
import { TelemetryEvent, AlertEvent } from '@trackit/shared';
import { NotFoundError, ValidationError } from '@trackit/shared';
import { createLogger } from '@trackit/shared';
import { CreateGeofenceDto, GetAlertsDto } from '../dto/alert.dto';
import { isWithinGeofence } from '../utils/geofence';

const logger = createLogger('alert-service');
const redis = getRedisClient();

export class AlertService {
  async createGeofence(data: CreateGeofenceDto) {
    const geofence = await prisma.geofence.create({
      data,
    });

    logger.info(`Geofence created: ${geofence.name} (${geofence.id})`);
    return geofence;
  }

  async getGeofences() {
    return prisma.geofence.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getGeofenceById(id: string) {
    const geofence = await prisma.geofence.findUnique({
      where: { id },
    });

    if (!geofence) {
      throw new NotFoundError('Geofence not found');
    }

    return geofence;
  }

  async processTelemetryEvent(event: TelemetryEvent) {
    const geofences = await prisma.geofence.findMany({
      where: { active: true },
    });

    for (const geofence of geofences) {
      const isInside = isWithinGeofence(
        event.latitude,
        event.longitude,
        geofence.centerLat,
        geofence.centerLng,
        geofence.radiusMeters
      );

      // Check debounce cache
      const debounceKey = `alert:${event.vehicleId}:${geofence.id}:${isInside ? 'inside' : 'outside'}`;
      const lastAlert = await redis.get(debounceKey);

      if (lastAlert) {
        // Skip if alert was generated recently (within 5 minutes)
        continue;
      }

      // Create alert if vehicle exited geofence
      if (!isInside) {
        const alert = await prisma.alert.create({
          data: {
            vehicleId: event.vehicleId,
            geofenceId: geofence.id,
            type: 'GEOFENCE_EXIT',
            severity: 'MEDIUM',
            message: `Vehicle ${event.vehicleId} exited geofence ${geofence.name}`,
            timestamp: new Date(event.timestamp),
          },
        });

        // Set debounce cache (5 minutes)
        await redis.setex(debounceKey, 300, '1');

        // Publish alert event
        const alertEvent: AlertEvent = {
          alertId: alert.id,
          vehicleId: event.vehicleId,
          geofenceId: geofence.id,
          type: 'GEOFENCE_EXIT',
          severity: 'MEDIUM',
          message: alert.message,
          timestamp: alert.timestamp.toISOString(),
        };

        await publishAlertEvent(alertEvent);
        logger.info(`Alert created: ${alert.id} for vehicle ${event.vehicleId}`);
      }
    }

    // Check for engine off alert
    if (event.engineStatus === 'OFF') {
      const debounceKey = `alert:${event.vehicleId}:engine_off`;
      const lastAlert = await redis.get(debounceKey);

      if (!lastAlert) {
        const alert = await prisma.alert.create({
          data: {
            vehicleId: event.vehicleId,
            type: 'ENGINE_OFF',
            severity: 'LOW',
            message: `Vehicle ${event.vehicleId} engine is off`,
            timestamp: new Date(event.timestamp),
          },
        });

        await redis.setex(debounceKey, 300, '1');

        const alertEvent: AlertEvent = {
          alertId: alert.id,
          vehicleId: event.vehicleId,
          type: 'ENGINE_OFF',
          severity: 'LOW',
          message: alert.message,
          timestamp: alert.timestamp.toISOString(),
        };

        await publishAlertEvent(alertEvent);
      }
    }
  }

  async getAlerts(filters: GetAlertsDto) {
    const where: any = {};

    if (filters.vehicleId) {
      where.vehicleId = filters.vehicleId;
    }

    if (filters.geofenceId) {
      where.geofenceId = filters.geofenceId;
    }

    if (filters.severity) {
      where.severity = filters.severity;
    }

    if (filters.resolved !== undefined) {
      where.resolved = filters.resolved;
    }

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          geofence: true,
        },
        orderBy: { timestamp: 'desc' },
        take: filters.limit,
        skip: filters.offset,
      }),
      prisma.alert.count({ where }),
    ]);

    return {
      alerts,
      total,
      limit: filters.limit,
      offset: filters.offset,
    };
  }

  async resolveAlert(id: string) {
    const alert = await prisma.alert.findUnique({
      where: { id },
    });

    if (!alert) {
      throw new NotFoundError('Alert not found');
    }

    if (alert.resolved) {
      throw new ValidationError('Alert already resolved');
    }

    const updated = await prisma.alert.update({
      where: { id },
      data: {
        resolved: true,
        resolvedAt: new Date(),
      },
    });

    logger.info(`Alert resolved: ${id}`);
    return updated;
  }
}
