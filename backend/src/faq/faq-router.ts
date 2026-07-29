/**
 * FAQ Service and Router.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { getPrismaClient } from '../lib/prisma.js';
import { authenticate } from '../middleware/authenticate.js';
import { tenantResolver } from '../middleware/tenant-resolver.js';
import { authorize } from '../middleware/authorize.js';

export async function listFaqsService() {
  const prisma = getPrismaClient();
  return prisma.faq.findMany({
    orderBy: { sortOrder: 'asc' },
  });
}

export async function createFaqService(questionPattern: string, answer: string, sortOrder = 0) {
  const prisma = getPrismaClient();
  return prisma.faq.create({
    data: { questionPattern, answer, sortOrder },
  });
}

export const faqRouter = Router();

faqRouter.use(authenticate, tenantResolver);

faqRouter.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const faqs = await listFaqsService();
    res.json({ success: true, data: faqs });
  } catch (err) {
    next(err);
  }
});

faqRouter.post('/', authorize('hospital_admin'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      questionPattern: z.string().min(1),
      answer: z.string().min(1),
      sortOrder: z.number().optional(),
    });
    const { questionPattern, answer, sortOrder } = schema.parse(req.body);
    const faq = await createFaqService(questionPattern, answer, sortOrder);
    res.status(201).json({ success: true, data: faq });
  } catch (err) {
    next(err);
  }
});
