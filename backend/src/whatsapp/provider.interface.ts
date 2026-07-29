/**
 * Provider-agnostic WhatsApp API interface.
 */
export interface ParsedMessage {
  messageId: string;
  from: string; // Phone number (E.164)
  timestamp: number;
  type: 'text' | 'interactive' | 'button';
  text?: string;
  buttonId?: string;
}

export interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface WhatsAppProvider {
  sendTextMessage(to: string, text: string): Promise<MessageResult>;
  sendInteractiveButtons(to: string, text: string, buttons: Array<{ id: string; title: string }>): Promise<MessageResult>;
  parseWebhookPayload(payload: any): ParsedMessage | null;
}
