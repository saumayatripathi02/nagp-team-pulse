import { z } from 'zod';

export const ACTIVITY_TYPES = ['steps', 'hydration', 'meditation', 'exercise', 'sleep', 'nutrition', 'other'] as const;

const date = z.string().date();

export const insightQuerySchema = z.object({
  from: date.optional().describe('Start date (YYYY-MM-DD), defaults to 30 days ago'),
  to: date.optional().describe('End date (YYYY-MM-DD), defaults to today'),
  activityType: z.enum(ACTIVITY_TYPES).optional(),
});

export const teamInsightQuerySchema = insightQuerySchema.extend({
  teamId: z.string().uuid().optional().describe('Admin only; managers are always scoped to their own team'),
});

export const ingestEventSchema = z.object({
  userId: z.string().uuid(),
  teamId: z.string().uuid().nullable().optional(),
  activityType: z.enum(ACTIVITY_TYPES),
  value: z.number().positive().default(1),
  occurredOn: date,
});

export type InsightQuery = z.infer<typeof insightQuerySchema>;
export type TeamInsightQuery = z.infer<typeof teamInsightQuerySchema>;
export type IngestEventInput = z.infer<typeof ingestEventSchema>;
