import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { vehiclesApi, Vehicle } from '../api/vehicles';
import { alertsApi, Alert } from '../api/alerts';
import { TelemetryEvent, AlertEvent } from '../types';
import MapView from '../components/MapView';
import VehicleList from '../components/VehicleList';
import AlertPanel from '../components/AlertPanel';
import AnalyticsCards from '../components/AnalyticsCards';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [vehiclePositions, setVehiclePositions] = useState<Map<string, TelemetryEvent>>(new Map());

  useEffect(() => {
    loadVehicles();
    loadAlerts();

    const interval = setInterval(() => {
      loadVehicles();
      loadAlerts();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on('vehicle:update', (event: TelemetryEvent) => {
      setVehiclePositions((prev) => {
        const updated = new Map(prev);
        updated.set(event.vehicleId, event);
        return updated;
      });
    });

    socket.on('alert:new', (event: AlertEvent) => {
      loadAlerts();
    });

    return () => {
      socket.off('vehicle:update');
      socket.off('alert:new');
    };
  }, [socket]);

  const loadVehicles = async () => {
    try {
      const data = await vehiclesApi.getVehicles();
      setVehicles(data);
    } catch (error) {
      console.error('Failed to load vehicles', error);
    }
  };

  const loadAlerts = async () => {
    try {
      const data = await alertsApi.getAlerts({ resolved: false, limit: 50 });
      setAlerts(data.alerts);
    } catch (error) {
      console.error('Failed to load alerts', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">TrackIt Admin Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{user?.email}</span>
            <button
              onClick={logout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnalyticsCards vehicles={vehicles} alerts={alerts} />
        
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MapView
              vehicles={vehicles}
              vehiclePositions={vehiclePositions}
              selectedVehicle={selectedVehicle}
              onVehicleSelect={setSelectedVehicle}
            />
          </div>
          <div className="space-y-6">
            <VehicleList
              vehicles={vehicles}
              vehiclePositions={vehiclePositions}
              selectedVehicle={selectedVehicle}
              onVehicleSelect={setSelectedVehicle}
            />
            <AlertPanel alerts={alerts} />
          </div>
        </div>
      </div>
    </div>
  );
}
