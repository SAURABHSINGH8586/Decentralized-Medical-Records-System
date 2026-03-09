import { Router } from 'express';
import { AuthController } from '../controller/auth.controller';
import { validateBody } from '../middleware/validate';
import { registerSchema, loginSchema } from '../dto/auth.dto';
import { verifyToken, extractTokenFromHeader } from '@trackit/shared';
import { AuthRequest } from '../controller/auth.controller';
import { UnauthorizedError } from '@trackit/shared';

const router = Router();
const controller = new AuthController();

function authenticateJWT(req: AuthRequest, res: any, next: any) {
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

router.post('/register', validateBody(registerSchema), controller.register.bind(controller));
router.post('/login', validateBody(loginSchema), controller.login.bind(controller));
router.get('/me', authenticateJWT, controller.getMe.bind(controller));

export default router;
