import { useMemo } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Vehicle } from '../api/vehicles';
import { TelemetryEvent } from '../types';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const containerStyle = {
  width: '100%',
  height: '600px',
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060,
};

interface MapViewProps {
  vehicles: Vehicle[];
  vehiclePositions: Map<string, TelemetryEvent>;
  selectedVehicle: Vehicle | null;
  onVehicleSelect: (vehicle: Vehicle | null) => void;
}

export default function MapView({ vehicles, vehiclePositions, selectedVehicle, onVehicleSelect }: MapViewProps) {
  const markers = useMemo(() => {
    return vehicles.map((vehicle) => {
      const position = vehiclePositions.get(vehicle.id);
      const latestTelemetry = vehicle.latestTelemetry;

      let lat = defaultCenter.lat;
      let lng = defaultCenter.lng;

      if (position) {
        lat = position.latitude;
        lng = position.longitude;
      } else if (latestTelemetry) {
        lat = latestTelemetry.latitude;
        lng = latestTelemetry.longitude;
      }

      return {
        vehicle,
        position: { lat, lng },
        telemetry: position || latestTelemetry,
      };
    });
  }, [vehicles, vehiclePositions]);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Map View</h2>
        <div className="h-96 bg-gray-100 rounded flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Google Maps API key not configured</p>
            <p className="text-sm text-gray-500">Set VITE_GOOGLE_MAPS_API_KEY in .env</p>
            <div className="mt-4 space-y-2">
              {markers.map((marker) => (
                <div key={marker.vehicle.id} className="text-sm">
                  <strong>{marker.vehicle.plateNumber}:</strong> {marker.position.lat.toFixed(4)}, {marker.position.lng.toFixed(4)}
                  {marker.telemetry && ` - Speed: ${marker.telemetry.speed.toFixed(1)} km/h`}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Live Map View</h2>
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <GoogleMap mapContainerStyle={containerStyle} center={defaultCenter} zoom={12}>
          {markers.map((marker) => (
            <Marker
              key={marker.vehicle.id}
              position={marker.position}
              onClick={() => onVehicleSelect(marker.vehicle)}
              icon={{
                url: marker.telemetry?.engineStatus === 'ON' ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
              }}
            >
              {selectedVehicle?.id === marker.vehicle.id && (
                <InfoWindow onCloseClick={() => onVehicleSelect(null)}>
                  <div>
                    <h3 className="font-semibold">{marker.vehicle.plateNumber}</h3>
                    <p>{marker.vehicle.manufacturer} {marker.vehicle.model}</p>
                    {marker.telemetry && (
                      <>
                        <p>Speed: {marker.telemetry.speed.toFixed(1)} km/h</p>
                        <p>Engine: {marker.telemetry.engineStatus}</p>
                      </>
                    )}
                  </div>
                </InfoWindow>
              )}
            </Marker>
          ))}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}
