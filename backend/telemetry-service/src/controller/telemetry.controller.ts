import { Response } from 'express';
import { TelemetryService } from '../service/telemetry.service';
import { AuthRequest } from '../middleware/auth';

const telemetryService = new TelemetryService();

export class TelemetryController {
  async ingestTelemetry(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const vehicleId = (req as any).vehicleId || req.params.vehicleId;
    if (!vehicleId) {
      return res.status(400).json({ error: { message: 'Vehicle ID required' } });
    }

    await telemetryService.ingestTelemetry(vehicleId, req.user.sub, req.body);
    res.json({ message: 'Telemetry ingested successfully' });
  }

  async getLatestState(req: AuthRequest, res: Response) {
    const state = await telemetryService.getLatestState(req.params.id);
    res.json(state);
  }

  async simulateTelemetry(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }

    const vehicleId = req.params.vehicleId || (req as any).vehicleId;
    if (!vehicleId) {
      return res.status(400).json({ error: { message: 'Vehicle ID required' } });
    }

    await telemetryService.simulateTelemetry(vehicleId, req.user.sub);
    res.json({ message: 'Telemetry simulated successfully' });
  }
}
