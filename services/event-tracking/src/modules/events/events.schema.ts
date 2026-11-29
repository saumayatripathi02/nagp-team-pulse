import { z } from 'zod';

export const ACTIVITY_TYPES = ['steps', 'hydration', 'meditation', 'exercise', 'sleep', 'nutrition', 'other'] as const;
export const BACKDATE_DAYS = 7;

const date = z.string().date();

export const createEventSchema = z.object({
  habitId: z.string().uuid().optional().describe('Required for streak tracking'),
  challengeId: z.string().uuid().optional(),
  activityType: z.enum(ACTIVITY_TYPES).default('other'),
  value: z.number().positive().default(1),
  occurredOn: date.optional().describe(`Defaults to today. Max ${BACKDATE_DAYS} days in the past, never in the future.`),
  note: z.string().trim().max(500).optional(),
  clientEventId: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .describe('Idempotency key. Retrying with the same key returns the original event.'),
});

export const eventIdParamSchema = z.object({ id: z.string().uuid() });

export const listEventsQuerySchema = z.object({
  habitId: z.string().uuid().optional(),
  activityType: z.enum(ACTIVITY_TYPES).optional(),
  from: date.optional(),
  to: date.optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
