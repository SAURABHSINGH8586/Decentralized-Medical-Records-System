import { prisma } from '../config/database';
import { getRedisClient } from '../config/redis';
import { publishTelemetryEvent } from '../config/kafka';
import { TelemetryEvent } from '@trackit/shared';
import { NotFoundError } from '@trackit/shared';
import { createLogger } from '@trackit/shared';
import { IngestTelemetryDto } from '../dto/telemetry.dto';
import axios from 'axios';

const logger = createLogger('telemetry-service');
const redis = getRedisClient();

export class TelemetryService {
  async ingestTelemetry(vehicleId: string, driverId: string, data: IngestTelemetryDto) {
    const timestamp = new Date().toISOString();

    // Persist to database
    await prisma.vehicleLatestState.upsert({
      where: { vehicleId },
      create: {
        vehicleId,
        timestamp: new Date(timestamp),
        latitude: data.latitude,
        longitude: data.longitude,
        speed: data.speed,
        engineStatus: data.engineStatus,
        heading: data.heading,
        rawPayload: data as any,
      },
      update: {
        timestamp: new Date(timestamp),
        latitude: data.latitude,
        longitude: data.longitude,
        speed: data.speed,
        engineStatus: data.engineStatus,
        heading: data.heading,
        rawPayload: data as any,
      },
    });

    // Update Redis cache
    const stateKey = `vehicle:${vehicleId}:state`;
    await redis.setex(
      stateKey,
      3600, // 1 hour TTL
      JSON.stringify({
        vehicleId,
        driverId,
        ...data,
        timestamp,
      })
    );

    // Publish to Kafka
    const event: TelemetryEvent = {
      vehicleId,
      driverId,
      latitude: data.latitude,
      longitude: data.longitude,
      speed: data.speed,
      engineStatus: data.engineStatus,
      heading: data.heading,
      timestamp,
    };

    await publishTelemetryEvent(event);

    logger.debug(`Telemetry ingested for vehicle ${vehicleId}`);
  }

  async getLatestState(vehicleId: string) {
    const state = await prisma.vehicleLatestState.findUnique({
      where: { vehicleId },
    });

    if (!state) {
      throw new NotFoundError('No telemetry data found for this vehicle');
    }

    return state;
  }

  async simulateTelemetry(vehicleId: string, driverId: string) {
    // Generate random telemetry data
    const baseLat = 40.7128; // NYC
    const baseLng = -74.0060;
    const lat = baseLat + (Math.random() - 0.5) * 0.1;
    const lng = baseLng + (Math.random() - 0.5) * 0.1;
    const speed = Math.random() * 80;
    const engineStatus = Math.random() > 0.1 ? 'ON' : 'OFF';
    const heading = Math.random() * 360;

    await this.ingestTelemetry(vehicleId, driverId, {
      latitude: lat,
      longitude: lng,
      speed,
      engineStatus: engineStatus as 'ON' | 'OFF',
      heading,
    });
  }
}
