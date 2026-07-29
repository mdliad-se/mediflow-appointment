/**
 * Super admin tenant management router.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import {
  listTenantsService,
  createTenantService,
  updateTenantService,
  getTenantStatsService,
} from './tenant-service.js';

export const tenantRouter = Router();

// Apply auth guards to all tenant routes (Super Admin only)
tenantRouter.use(authenticate, authorize('super_admin'));

const createTenantSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/i, 'Slug must be alphanumeric and hyphens'),
  whatsappNumber: z.string().min(1),
  plan: z.enum(['free', 'basic', 'pro']),
  address: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  welcomeMessage: z.string().optional(),
});

const updateTenantSchema = z.object({
  name: z.string().optional(),
  whatsappNumber: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  plan: z.enum(['free', 'basic', 'pro']).optional(),
  address: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  logoUrl: z.string().optional(),
  welcomeMessage: z.string().optional(),
});

tenantRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const tenants = await listTenantsService();
    res.json({ success: true, data: tenants });
  } catch (err) {
    next(err);
  }
});

tenantRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createTenantSchema.parse(req.body);
    const tenant = await createTenantService(payload);
    res.status(201).json({ success: true, data: tenant });
  } catch (err) {
    next(err);
  }
});

tenantRouter.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = updateTenantSchema.parse(req.body);
    const tenant = await updateTenantService(req.params.id, payload);
    res.json({ success: true, data: tenant });
  } catch (err) {
    next(err);
  }
});

tenantRouter.get('/:id/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await getTenantStatsService(req.params.id);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});
