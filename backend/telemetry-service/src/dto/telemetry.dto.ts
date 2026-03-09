import { z } from 'zod';

export const ingestTelemetrySchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  speed: z.number().min(0),
  engineStatus: z.enum(['ON', 'OFF']),
  heading: z.number().min(0).max(360).optional(),
});

export type IngestTelemetryDto = z.infer<typeof ingestTelemetrySchema>;
