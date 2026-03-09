import { apiClient } from './client';

export interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  manufacturer: string;
  year: number;
  status: string;
  latestTelemetry?: {
    latitude: number;
    longitude: number;
    speed: number;
    engineStatus: string;
    timestamp: string;
  };
}

export const vehiclesApi = {
  getVehicles: async (): Promise<Vehicle[]> => {
    const response = await apiClient.get('/vehicles');
    return response.data;
  },

  getVehicle: async (id: string): Promise<Vehicle> => {
    const response = await apiClient.get(`/vehicles/${id}`);
    return response.data;
  },

  getMyVehicle: async (): Promise<{ vehicle: Vehicle | null }> => {
    const response = await apiClient.get('/vehicles/me');
    return response.data;
  },

  createVehicle: async (data: Partial<Vehicle>): Promise<Vehicle> => {
    const response = await apiClient.post('/vehicles', data);
    return response.data;
  },

  assignDriver: async (vehicleId: string, driverId: string): Promise<any> => {
    const response = await apiClient.post(`/vehicles/${vehicleId}/assign`, { driverId });
    return response.data;
  },
};
