/**
 * Unit & Integration tests for WhatsApp Bot Engine & Session Store.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { MockWhatsAppProvider } from '../../src/whatsapp/mock-provider.js';

describe('WhatsApp Adapter Layer', () => {
  const provider = new MockWhatsAppProvider();

  it('parses incoming webhook text payload', () => {
    const parsed = provider.parseWebhookPayload({
      id: 'msg-001',
      from: '+8801700000000',
      text: 'Hello doctor',
    });

    expect(parsed).not.toBeNull();
    expect(parsed?.from).toBe('+8801700000000');
    expect(parsed?.text).toBe('Hello doctor');
  });

  it('sends text and button responses', async () => {
    const textRes = await provider.sendTextMessage('+8801700000000', 'Test message');
    expect(textRes.success).toBe(true);

    const btnRes = await provider.sendInteractiveButtons('+8801700000000', 'Choose', [
      { id: 'opt_1', title: 'Option 1' },
    ]);
    expect(btnRes.success).toBe(true);
    expect(provider.sentMessages).toHaveLength(2);
  });
});
