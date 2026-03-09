import { Vehicle } from '../api/vehicles';
import { Alert } from '../api/alerts';

interface AnalyticsCardsProps {
  vehicles: Vehicle[];
  alerts: Alert[];
}

export default function AnalyticsCards({ vehicles, alerts }: AnalyticsCardsProps) {
  const activeVehicles = vehicles.filter((v) => v.latestTelemetry && v.latestTelemetry.engineStatus === 'ON').length;
  const avgSpeed = vehicles.reduce((sum, v) => {
    const speed = v.latestTelemetry?.speed || 0;
    return sum + speed;
  }, 0) / (vehicles.length || 1);
  const unresolvedAlerts = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Total Vehicles</h3>
        <p className="text-3xl font-bold text-gray-900">{vehicles.length}</p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Active Vehicles</h3>
        <p className="text-3xl font-bold text-green-600">{activeVehicles}</p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Avg Speed</h3>
        <p className="text-3xl font-bold text-blue-600">{avgSpeed.toFixed(0)} km/h</p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Active Alerts</h3>
        <p className="text-3xl font-bold text-red-600">{unresolvedAlerts}</p>
      </div>
    </div>
  );
}
