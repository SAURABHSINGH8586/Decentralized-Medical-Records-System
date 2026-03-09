import { Alert } from '../api/alerts';
import { alertsApi } from '../api/alerts';
import { useState } from 'react';

interface AlertPanelProps {
  alerts: Alert[];
}

export default function AlertPanel({ alerts }: AlertPanelProps) {
  const [resolving, setResolving] = useState<Set<string>>(new Set());

  const handleResolve = async (id: string) => {
    setResolving((prev) => new Set(prev).add(id));
    try {
      await alertsApi.resolveAlert(id);
    } catch (error) {
      console.error('Failed to resolve alert', error);
    } finally {
      setResolving((prev) => {
        const updated = new Set(prev);
        updated.delete(id);
        return updated;
      });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'MEDIUM':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'LOW':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Recent Alerts</h2>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {alerts.length === 0 ? (
          <p className="text-gray-500 text-sm">No active alerts</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className={`p-3 border rounded ${getSeverityColor(alert.severity)}`}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-semibold text-sm">{alert.type}</p>
                  <p className="text-xs mt-1">{alert.message}</p>
                  <p className="text-xs mt-1 opacity-75">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
                {!alert.resolved && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    disabled={resolving.has(alert.id)}
                    className="ml-2 px-2 py-1 text-xs bg-white rounded hover:bg-gray-50 disabled:opacity-50"
                  >
                    {resolving.has(alert.id) ? '...' : 'Resolve'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
