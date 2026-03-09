import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { vehiclesApi, Vehicle } from '../api/vehicles';
import { telemetryApi } from '../api/telemetry';

export default function DriverDashboardPage() {
  const { user, logout } = useAuth();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadVehicle();
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
    };
  }, []);

  const loadVehicle = async () => {
    try {
      const data = await vehiclesApi.getMyVehicle();
      setVehicle(data.vehicle);
    } catch (error) {
      console.error('Failed to load vehicle', error);
    }
  };

  const startSimulation = async () => {
    if (!vehicle) return;

    setSimulating(true);
    const interval = setInterval(async () => {
      try {
        await telemetryApi.simulate(vehicle.id);
      } catch (error) {
        console.error('Failed to simulate telemetry', error);
      }
    }, 5000); // Send every 5 seconds

    setSimulationInterval(interval);
  };

  const stopSimulation = () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
    setSimulating(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">TrackIt Driver Dashboard</h1>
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
        {vehicle ? (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Assigned Vehicle</h2>
            <div className="space-y-2">
              <p><strong>Plate:</strong> {vehicle.plateNumber}</p>
              <p><strong>Model:</strong> {vehicle.manufacturer} {vehicle.model}</p>
              <p><strong>Year:</strong> {vehicle.year}</p>
              <p><strong>Status:</strong> {vehicle.status}</p>
            </div>

            {vehicle.latestTelemetry && (
              <div className="mt-6 p-4 bg-gray-50 rounded">
                <h3 className="font-semibold mb-2">Latest Telemetry</h3>
                <p><strong>Location:</strong> {vehicle.latestTelemetry.latitude.toFixed(4)}, {vehicle.latestTelemetry.longitude.toFixed(4)}</p>
                <p><strong>Speed:</strong> {vehicle.latestTelemetry.speed.toFixed(1)} km/h</p>
                <p><strong>Engine:</strong> {vehicle.latestTelemetry.engineStatus}</p>
              </div>
            )}

            <div className="mt-6">
              {!simulating ? (
                <button
                  onClick={startSimulation}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Start Telemetry Simulation
                </button>
              ) : (
                <button
                  onClick={stopSimulation}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Stop Simulation
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600">No vehicle assigned. Please contact an administrator.</p>
          </div>
        )}
      </div>
    </div>
  );
}
