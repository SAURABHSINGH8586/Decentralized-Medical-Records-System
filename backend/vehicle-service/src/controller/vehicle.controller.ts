import { Response } from 'express';
import { VehicleService } from '../service/vehicle.service';
import { AuthRequest } from '../middleware/auth';

const vehicleService = new VehicleService();

export class VehicleController {
  async createVehicle(req: AuthRequest, res: Response) {
    const vehicle = await vehicleService.createVehicle(req.body);
    res.status(201).json(vehicle);
  }

  async getVehicles(req: AuthRequest, res: Response) {
    const vehicles = await vehicleService.getVehicles();
    res.json(vehicles);
  }

  async getVehicleById(req: AuthRequest, res: Response) {
    const vehicle = await vehicleService.getVehicleById(req.params.id);
    res.json(vehicle);
  }

  async assignDriver(req: AuthRequest, res: Response) {
    const assignment = await vehicleService.assignDriver(req.params.id, req.body);
    res.json(assignment);
  }

  async unassignDriver(req: AuthRequest, res: Response) {
    await vehicleService.unassignDriver(req.params.id);
    res.json({ message: 'Driver unassigned successfully' });
  }

  async getMyVehicle(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    const vehicle = await vehicleService.getVehicleByDriverId(req.user.sub);
    res.json({ vehicle });
  }
}
