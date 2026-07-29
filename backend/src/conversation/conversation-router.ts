/**
 * Conversation & Live Chat router for staff dashboard.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { tenantResolver } from '../middleware/tenant-resolver.js';
import {
  listConversationsService,
  sendStaffReplyService,
  resolveConversationService,
} from './conversation-service.js';

export const conversationRouter = Router();

conversationRouter.use(authenticate, tenantResolver);

conversationRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as 'BOT' | 'HANDOFF' | 'RESOLVED' | undefined;
    const conversations = await listConversationsService(status);
    res.json({ success: true, data: conversations });
  } catch (err) {
    next(err);
  }
});

conversationRouter.post('/:id/reply', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({ content: z.string().min(1) });
    const { content } = schema.parse(req.body);
    const staffId = req.user!.userId;

    const message = await sendStaffReplyService(req.params.id, staffId, content);
    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
});

conversationRouter.patch('/:id/resolve', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await resolveConversationService(req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
