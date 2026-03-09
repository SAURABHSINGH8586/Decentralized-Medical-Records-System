import { Router } from 'express';
import { VehicleController } from '../controller/vehicle.controller';
import { validateBody } from '../middleware/validate';
import { authenticateJWT, requireRole } from '../middleware/auth';
import { createVehicleSchema, assignDriverSchema } from '../dto/vehicle.dto';

const router = Router();
const controller = new VehicleController();

router.use(authenticateJWT);

router.post('/', requireRole('ADMIN'), validateBody(createVehicleSchema), controller.createVehicle.bind(controller));
router.get('/', controller.getVehicles.bind(controller));
router.get('/me', requireRole('DRIVER'), controller.getMyVehicle.bind(controller));
router.get('/:id', controller.getVehicleById.bind(controller));
router.post('/:id/assign', requireRole('ADMIN'), validateBody(assignDriverSchema), controller.assignDriver.bind(controller));
router.post('/:id/unassign', requireRole('ADMIN'), controller.unassignDriver.bind(controller));

export default router;
