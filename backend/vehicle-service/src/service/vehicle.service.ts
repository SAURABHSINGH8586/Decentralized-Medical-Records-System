import { prisma } from '../config/database';
import { NotFoundError, ValidationError } from '@trackit/shared';
import { createLogger } from '@trackit/shared';
import { CreateVehicleDto, AssignDriverDto } from '../dto/vehicle.dto';
import axios from 'axios';
import { getEnv } from '@trackit/shared';

const logger = createLogger('vehicle-service');

export class VehicleService {
  async createVehicle(data: CreateVehicleDto) {
    const existing = await prisma.vehicle.findUnique({
      where: { plateNumber: data.plateNumber },
    });

    if (existing) {
      throw new ValidationError('Vehicle with this plate number already exists');
    }

    const vehicle = await prisma.vehicle.create({
      data,
    });

    logger.info(`Vehicle created: ${vehicle.plateNumber}`);
    return vehicle;
  }

  async getVehicles() {
    const vehicles = await prisma.vehicle.findMany({
      include: {
        assignments: {
          where: { active: true },
          take: 1,
          orderBy: { assignedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Fetch latest telemetry for each vehicle
    const vehiclesWithTelemetry = await Promise.all(
      vehicles.map(async (vehicle) => {
        try {
          const env = getEnv();
          const telemetryUrl = process.env.TELEMETRY_SERVICE_URL || `http://telemetry-service:3003`;
          const response = await axios.get(
            `${telemetryUrl}/telemetry/vehicles/${vehicle.id}/latest`,
            { timeout: 2000 }
          ).catch(() => null);
          
          return {
            ...vehicle,
            latestTelemetry: response?.data || null,
          };
        } catch (error) {
          logger.warn(`Failed to fetch telemetry for vehicle ${vehicle.id}`);
          return {
            ...vehicle,
            latestTelemetry: null,
          };
        }
      })
    );

    return vehiclesWithTelemetry;
  }

  async getVehicleById(id: string) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        assignments: {
          where: { active: true },
          take: 1,
          orderBy: { assignedAt: 'desc' },
        },
      },
    });

    if (!vehicle) {
      throw new NotFoundError('Vehicle not found');
    }

    return vehicle;
  }

  async assignDriver(vehicleId: string, data: AssignDriverDto) {
    const vehicle = await this.getVehicleById(vehicleId);

    // Deactivate existing assignments
    await prisma.vehicleAssignment.updateMany({
      where: {
        vehicleId,
        active: true,
      },
      data: {
        active: false,
        unassignedAt: new Date(),
      },
    });

    // Create new assignment
    const assignment = await prisma.vehicleAssignment.create({
      data: {
        vehicleId,
        driverId: data.driverId,
        active: true,
      },
    });

    logger.info(`Driver ${data.driverId} assigned to vehicle ${vehicleId}`);
    return assignment;
  }

  async unassignDriver(vehicleId: string) {
    await prisma.vehicleAssignment.updateMany({
      where: {
        vehicleId,
        active: true,
      },
      data: {
        active: false,
        unassignedAt: new Date(),
      },
    });

    logger.info(`Driver unassigned from vehicle ${vehicleId}`);
  }

  async getVehicleByDriverId(driverId: string) {
    const assignment = await prisma.vehicleAssignment.findFirst({
      where: {
        driverId,
        active: true,
      },
      include: {
        vehicle: true,
      },
      orderBy: {
        assignedAt: 'desc',
      },
    });

    return assignment?.vehicle || null;
  }
}
