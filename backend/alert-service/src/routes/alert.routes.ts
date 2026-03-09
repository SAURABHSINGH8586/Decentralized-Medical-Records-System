import { Router } from 'express';
import { AlertController } from '../controller/alert.controller';
import { validateBody, validateQuery } from '../middleware/validate';
import { authenticateJWT, requireRole } from '../middleware/auth';
import { createGeofenceSchema, getAlertsSchema } from '../dto/alert.dto';

const router = Router();
const controller = new AlertController();

router.use(authenticateJWT);

router.post('/geofences', requireRole('ADMIN'), validateBody(createGeofenceSchema), controller.createGeofence.bind(controller));
router.get('/geofences', controller.getGeofences.bind(controller));
router.get('/geofences/:id', controller.getGeofenceById.bind(controller));
router.get('/alerts', validateQuery(getAlertsSchema), controller.getAlerts.bind(controller));
router.post('/alerts/:id/resolve', requireRole('ADMIN'), controller.resolveAlert.bind(controller));

export default router;
