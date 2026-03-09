import { z } from 'zod';

export const createVehicleSchema = z.object({
  plateNumber: z.string().min(1),
  model: z.string().min(1),
  manufacturer: z.string().min(1),
  year: z.number().int().min(1900).max(2100),
  status: z.enum(['ACTIVE', 'INACTIVE', 'MAINTENANCE']).default('ACTIVE'),
});

export const assignDriverSchema = z.object({
  driverId: z.string().min(1),
});

export type CreateVehicleDto = z.infer<typeof createVehicleSchema>;
export type AssignDriverDto = z.infer<typeof assignDriverSchema>;
