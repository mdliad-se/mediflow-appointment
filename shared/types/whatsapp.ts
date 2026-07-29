/**
 * WhatsApp adapter layer types.
 * Provider-agnostic — any WhatsApp API provider implements these interfaces.
 */

export type MessageType = 'text' | 'interactive' | 'template' | 'image' | 'document';

export interface ParsedMessage {
  messageId: string;
  from: string; // Phone number (E.164 format)
  timestamp: number;
  type: MessageType;
  text?: string;
  interactiveReply?: {
    buttonId?: string;
    listRowId?: string;
    title?: string;
  };
}

export interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface TemplateMessage {
  templateName: string;
  language: string;
  components: TemplateComponent[];
}

export interface TemplateComponent {
  type: 'header' | 'body' | 'button';
  parameters: TemplateParameter[];
}

export interface TemplateParameter {
  type: 'text' | 'image' | 'document';
  text?: string;
  imageUrl?: string;
}

export interface InteractiveButton {
  id: string;
  title: string; // Max 20 chars
}

export interface InteractiveListRow {
  id: string;
  title: string; // Max 24 chars
  description?: string; // Max 72 chars
}

export interface InteractiveListSection {
  title: string;
  rows: InteractiveListRow[];
}

/**
 * Bot conversation state stored in Redis.
 */
export type BotState =
  | 'START'
  | 'GREETING'
  | 'SELECT_DEPT'
  | 'SELECT_DOCTOR'
  | 'SELECT_SLOT'
  | 'CONFIRM'
  | 'BOOKING_CONFIRMED'
  | 'CHECK_BOOKING'
  | 'FAQ'
  | 'HANDOFF'
  | 'LIVE_CHAT';

export interface BotSessionContext {
  departmentId?: string;
  doctorId?: string;
  slotId?: string;
  slotDate?: string;
  patientName?: string;
  patientPhone?: string;
  bookingId?: string;
}

export interface BotSession {
  state: BotState;
  context: BotSessionContext;
  lastActivity: number;
  ttl: number;
}

/**
 * Conversation (chat history) types for admin dashboard.
 */
export type ConversationStatus = 'bot' | 'handoff' | 'resolved';

export interface ConversationMessage {
  id: string;
  direction: 'inbound' | 'outbound';
  content: string;
  timestamp: string;
  senderType: 'patient' | 'bot' | 'staff';
  staffUserId?: string;
}

export interface Conversation {
  id: string;
  patientPhone: string;
  patientName: string | null;
  status: ConversationStatus;
  messages: ConversationMessage[];
  assignedStaffId: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Reminder types.
 */
export type ReminderType = '24hr' | '2hr';
export type ReminderStatus = 'pending' | 'sent' | 'failed';

export interface Reminder {
  id: string;
  bookingId: string;
  type: ReminderType;
  status: ReminderStatus;
  scheduledFor: string;
  sentAt: string | null;
  createdAt: string;
}
