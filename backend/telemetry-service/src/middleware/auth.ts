import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader, JWTPayload, ForbiddenError } from '@trackit/shared';
import axios from 'axios';

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
  const token = extractTokenFromHeader(req.headers.authorization);
  if (!token) {
    return res.status(401).json({ error: { message: 'No token provided' } });
  }
  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    return res.status(401).json({ error: { message: 'Invalid token' } });
  }
}

export function requireRole(...roles: ('ADMIN' | 'DRIVER')[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
}

export async function validateVehicleAssignment(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'DRIVER') {
    return next();
  }

  try {
    const vehicleServiceUrl = process.env.VEHICLE_SERVICE_URL || 'http://vehicle-service:3002';
    const response = await axios.get(
      `${vehicleServiceUrl}/vehicles/me`,
      {
        headers: { Authorization: req.headers.authorization },
        timeout: 2000,
      }
    );

    const vehicle = response.data?.vehicle;
    if (!vehicle) {
      return res.status(403).json({ error: { message: 'No vehicle assigned' } });
    }

    (req as any).vehicleId = vehicle.id;
    next();
  } catch (error: any) {
    return res.status(403).json({ error: { message: 'Failed to validate vehicle assignment' } });
  }
}
