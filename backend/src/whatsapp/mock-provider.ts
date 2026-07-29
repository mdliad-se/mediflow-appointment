/**
 * Mock WhatsApp Provider for local testing & development.
 */
import type { WhatsAppProvider, ParsedMessage, MessageResult } from './provider.interface.js';
import { logger } from '../lib/logger.js';

export class MockWhatsAppProvider implements WhatsAppProvider {
  public sentMessages: Array<{ to: string; type: string; payload: any }> = [];

  async sendTextMessage(to: string, text: string): Promise<MessageResult> {
    logger.info(`[MockWhatsApp] Text to ${to}: ${text}`);
    this.sentMessages.push({ to, type: 'text', payload: text });
    return { success: true, messageId: `mock-msg-${Date.now()}` };
  }

  async sendInteractiveButtons(to: string, text: string, buttons: Array<{ id: string; title: string }>): Promise<MessageResult> {
    logger.info(`[MockWhatsApp] Buttons to ${to}: ${text} | Buttons: ${buttons.map(b => b.title).join(', ')}`);
    this.sentMessages.push({ to, type: 'buttons', payload: { text, buttons } });
    return { success: true, messageId: `mock-btn-${Date.now()}` };
  }

  parseWebhookPayload(payload: any): ParsedMessage | null {
    if (!payload || !payload.from) return null;
    return {
      messageId: payload.id || `mock-${Date.now()}`,
      from: payload.from,
      timestamp: Date.now(),
      type: payload.buttonId ? 'button' : 'text',
      text: payload.text,
      buttonId: payload.buttonId,
    };
  }
}
