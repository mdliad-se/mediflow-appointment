/**
 * Auth router exposing login, refresh token, and me endpoints.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { loginService, refreshService, getProfileService } from './auth-service.js';
import { authenticate } from '../middleware/authenticate.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const credentials = loginSchema.parse(req.body);
    const result = await loginService(credentials);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const result = await refreshService(refreshToken);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }
    const profile = await getProfileService(req.user);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});
