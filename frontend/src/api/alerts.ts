import { apiClient } from './client';

export interface Alert {
  id: string;
  vehicleId: string;
  geofenceId?: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
  timestamp: string;
  resolved: boolean;
}

export interface Geofence {
  id: string;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  active: boolean;
}

export const alertsApi = {
  getAlerts: async (filters?: {
    vehicleId?: string;
    severity?: string;
    resolved?: boolean;
  }): Promise<{ alerts: Alert[]; total: number }> => {
    const response = await apiClient.get('/alerts/alerts', { params: filters });
    return response.data;
  },

  getGeofences: async (): Promise<Geofence[]> => {
    const response = await apiClient.get('/alerts/geofences');
    return response.data;
  },

  createGeofence: async (data: Partial<Geofence>): Promise<Geofence> => {
    const response = await apiClient.post('/alerts/geofences', data);
    return response.data;
  },

  resolveAlert: async (id: string): Promise<Alert> => {
    const response = await apiClient.post(`/alerts/alerts/${id}/resolve`);
    return response.data;
  },
};
