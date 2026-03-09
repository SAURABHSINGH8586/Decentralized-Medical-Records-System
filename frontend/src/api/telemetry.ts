import { apiClient } from './client';

export interface TelemetryDto {
  latitude: number;
  longitude: number;
  speed: number;
  engineStatus: 'ON' | 'OFF';
  heading?: number;
}

export const telemetryApi = {
  ingest: async (data: TelemetryDto): Promise<void> => {
    await apiClient.post('/telemetry/ingest', data);
  },

  simulate: async (vehicleId: string): Promise<void> => {
    await apiClient.post(`/telemetry/simulate/${vehicleId}`);
  },
};
