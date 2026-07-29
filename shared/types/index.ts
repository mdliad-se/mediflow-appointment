/**
 * Shared types barrel export.
 */
export type {
  ApiResponse,
  PaginatedResponse,
} from './api.js';

export type {
  Role,
  JwtPayload,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  UserProfile,
} from './auth.js';

export type {
  Tenant,
  TenantStatus,
  TenantPlan,
  CreateTenantRequest,
  UpdateTenantRequest,
  TenantStats,
} from './tenant.js';

export type {
  Department,
  Doctor,
  CreateDoctorRequest,
  UpdateDoctorRequest,
  DayOfWeek,
  Schedule,
  SetScheduleRequest,
  TimeSlot,
  TimeSlotStatus,
  Holiday,
} from './doctor.js';

export type {
  Booking,
  BookingStatus,
  CreateBookingRequest,
  UpdateBookingRequest,
  Patient,
  Faq,
  CreateFaqRequest,
  UpdateFaqRequest,
} from './booking.js';

export type {
  MessageType,
  ParsedMessage,
  MessageResult,
  TemplateMessage,
  TemplateComponent,
  TemplateParameter,
  InteractiveButton,
  InteractiveListRow,
  InteractiveListSection,
  BotState,
  BotSessionContext,
  BotSession,
  ConversationStatus,
  ConversationMessage,
  Conversation,
  ReminderType,
  ReminderStatus,
  Reminder,
} from './whatsapp.js';
