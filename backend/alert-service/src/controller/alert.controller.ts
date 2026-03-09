import { Response } from 'express';
import { AlertService } from '../service/alert.service';
import { AuthRequest } from '../middleware/auth';

const alertService = new AlertService();

export class AlertController {
  async createGeofence(req: AuthRequest, res: Response) {
    const geofence = await alertService.createGeofence(req.body);
    res.status(201).json(geofence);
  }

  async getGeofences(req: AuthRequest, res: Response) {
    const geofences = await alertService.getGeofences();
    res.json(geofences);
  }

  async getGeofenceById(req: AuthRequest, res: Response) {
    const geofence = await alertService.getGeofenceById(req.params.id);
    res.json(geofence);
  }

  async getAlerts(req: AuthRequest, res: Response) {
    const result = await alertService.getAlerts(req.query as any);
    res.json(result);
  }

  async resolveAlert(req: AuthRequest, res: Response) {
    const alert = await alertService.resolveAlert(req.params.id);
    res.json(alert);
  }
}
