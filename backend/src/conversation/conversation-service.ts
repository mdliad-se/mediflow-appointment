/**
 * Conversation and Live Chat service logic.
 */
import { getPrismaClient } from '../lib/prisma.js';
import { MockWhatsAppProvider } from '../whatsapp/mock-provider.js';

const provider = new MockWhatsAppProvider();

export async function listConversationsService(status?: 'BOT' | 'HANDOFF' | 'RESOLVED') {
  const prisma = getPrismaClient();
  return prisma.conversationRecord.findMany({
    where: status ? { status } : undefined,
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function sendStaffReplyService(conversationId: string, staffUserId: string, messageText: string) {
  const prisma = getPrismaClient();

  const conversation = await prisma.conversationRecord.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) throw new Error('Conversation not found');

  // 1. Send outbound message via WhatsApp provider
  await provider.sendTextMessage(conversation.patientPhone, messageText);

  // 2. Save message record to database
  return prisma.chatMessage.create({
    data: {
      conversationId,
      direction: 'OUTBOUND',
      content: messageText,
      senderType: 'STAFF',
      staffUserId,
    },
  });
}

export async function resolveConversationService(conversationId: string) {
  const prisma = getPrismaClient();
  return prisma.conversationRecord.update({
    where: { id: conversationId },
    data: { status: 'RESOLVED' },
  });
}
