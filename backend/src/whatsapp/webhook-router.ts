/**
 * Webhook Router for incoming WhatsApp messages.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { MockWhatsAppProvider } from './mock-provider.js';
import { handleIncomingMessage } from '../bot/flow-engine.js';

export const webhookRouter = Router();
const provider = new MockWhatsAppProvider();

/** Webhook verification endpoint */
webhookRouter.get('/whatsapp', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === 'mediflow-webhook-token') {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

/** Webhook incoming message handler endpoint */
webhookRouter.post('/whatsapp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.headers['x-tenant-id'] as string || req.body.tenantId;

    if (!tenantId) {
      res.status(400).json({ success: false, error: 'Tenant ID required' });
      return;
    }

    const parsed = provider.parseWebhookPayload(req.body);
    if (parsed) {
      await handleIncomingMessage(tenantId, parsed, provider);
    }

    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
});
