import { Request, Response } from 'express';
import { AuthService } from '../service/auth.service';
import { JWTPayload } from '@trackit/shared';

const authService = new AuthService();

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export class AuthController {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  }

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    res.json(result);
  }

  async getMe(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Unauthorized' } });
    }
    const user = await authService.getMe(req.user.sub);
    res.json({ user });
  }
}
