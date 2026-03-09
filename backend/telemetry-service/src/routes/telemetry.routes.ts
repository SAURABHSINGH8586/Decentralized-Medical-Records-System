import { Router } from 'express';
import { TelemetryController } from '../controller/telemetry.controller';
import { validateBody } from '../middleware/validate';
import { authenticateJWT, requireRole, validateVehicleAssignment } from '../middleware/auth';
import { ingestTelemetrySchema } from '../dto/telemetry.dto';

const router = Router();
const controller = new TelemetryController();

router.use(authenticateJWT);

router.post(
  '/ingest',
  requireRole('DRIVER'),
  validateVehicleAssignment,
  validateBody(ingestTelemetrySchema),
  controller.ingestTelemetry.bind(controller)
);

router.post(
  '/ingest/:vehicleId',
  requireRole('ADMIN'),
  validateBody(ingestTelemetrySchema),
  controller.ingestTelemetry.bind(controller)
);

router.get(
  '/vehicles/:id/latest',
  requireRole('ADMIN'),
  controller.getLatestState.bind(controller)
);

router.post(
  '/simulate/:vehicleId',
  requireRole('ADMIN'),
  controller.simulateTelemetry.bind(controller)
);

export default router;
