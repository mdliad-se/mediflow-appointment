/**
 * Redis Session Store for Chatbot State Machine.
 */
import { getRedisClient } from '../lib/redis.js';

export type BotState =
  | 'START'
  | 'GREETING'
  | 'SELECT_DEPT'
  | 'SELECT_DOCTOR'
  | 'SELECT_SLOT'
  | 'CONFIRM'
  | 'HANDOFF';

export interface BotSession {
  state: BotState;
  context: {
    departmentId?: string;
    doctorId?: string;
    slotId?: string;
    patientName?: string;
  };
  lastActivity: number;
}

const SESSION_TTL = 3600; // 1 hour session expiry

export async function getBotSession(tenantId: string, phone: string): Promise<BotSession> {
  const redis = getRedisClient();
  const key = `tenant:${tenantId}:session:${phone}`;
  const data = await redis.get(key);

  if (!data) {
    return { state: 'START', context: {}, lastActivity: Date.now() };
  }

  try {
    return JSON.parse(data);
  } catch {
    return { state: 'START', context: {}, lastActivity: Date.now() };
  }
}

export async function saveBotSession(tenantId: string, phone: string, session: BotSession): Promise<void> {
  const redis = getRedisClient();
  const key = `tenant:${tenantId}:session:${phone}`;
  session.lastActivity = Date.now();
  await redis.setex(key, SESSION_TTL, JSON.stringify(session));
}

export async function clearBotSession(tenantId: string, phone: string): Promise<void> {
  const redis = getRedisClient();
  const key = `tenant:${tenantId}:session:${phone}`;
  await redis.del(key);
}
