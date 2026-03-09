import { Vehicle } from '../api/vehicles';
import { TelemetryEvent } from '../types';

interface VehicleListProps {
  vehicles: Vehicle[];
  vehiclePositions: Map<string, TelemetryEvent>;
  selectedVehicle: Vehicle | null;
  onVehicleSelect: (vehicle: Vehicle | null) => void;
}

export default function VehicleList({ vehicles, vehiclePositions, selectedVehicle, onVehicleSelect }: VehicleListProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Fleet</h2>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {vehicles.map((vehicle) => {
          const position = vehiclePositions.get(vehicle.id);
          const telemetry = position || vehicle.latestTelemetry;
          const isSelected = selectedVehicle?.id === vehicle.id;

          return (
            <div
              key={vehicle.id}
              onClick={() => onVehicleSelect(isSelected ? null : vehicle)}
              className={`p-3 border rounded cursor-pointer transition-colors ${
                isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{vehicle.plateNumber}</p>
                  <p className="text-sm text-gray-600">{vehicle.manufacturer} {vehicle.model}</p>
                </div>
                <div className="text-right">
                  {telemetry && (
                    <>
                      <p className="text-sm font-medium">{telemetry.speed.toFixed(0)} km/h</p>
                      <p className={`text-xs ${telemetry.engineStatus === 'ON' ? 'text-green-600' : 'text-red-600'}`}>
                        {telemetry.engineStatus}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
