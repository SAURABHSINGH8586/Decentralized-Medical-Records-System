import { z } from 'zod';

export const createGeofenceSchema = z.object({
  name: z.string().min(1),
  centerLat: z.number().min(-90).max(90),
  centerLng: z.number().min(-180).max(180),
  radiusMeters: z.number().min(1),
  active: z.boolean().default(true),
});

export const getAlertsSchema = z.object({
  vehicleId: z.string().optional(),
  geofenceId: z.string().optional(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  resolved: z.boolean().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export type CreateGeofenceDto = z.infer<typeof createGeofenceSchema>;
export type GetAlertsDto = z.infer<typeof getAlertsSchema>;
