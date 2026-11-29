import { z } from 'zod';

export const ACTIVITY_TYPES = ['steps', 'hydration', 'meditation', 'exercise', 'sleep', 'nutrition', 'other'] as const;
export const METRICS = ['count', 'minutes', 'steps'] as const;
export const SCOPES = ['company', 'team'] as const;
export const STATUSES = ['upcoming', 'active', 'completed', 'cancelled'] as const;

const date = z.string().date();

export const createChallengeSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(2000).optional(),
    activityType: z.enum(ACTIVITY_TYPES).default('other'),
    metric: z.enum(METRICS).default('count'),
    targetValue: z.number().positive().optional(),
    scope: z.enum(SCOPES).default('team'),
    teamId: z.string().uuid().optional().describe('Team scope only. Defaults to your team; only admins may target another team.'),
    startDate: date,
    endDate: date,
  })
  .refine((d) => d.endDate >= d.startDate, { message: 'endDate must be on or after startDate', path: ['endDate'] });

export const updateChallengeSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(2000),
    targetValue: z.number().positive(),
    startDate: date,
    endDate: date,
    cancelled: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });

export const challengeIdParamSchema = z.object({ id: z.string().uuid() });

export const listChallengesQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  activityType: z.enum(ACTIVITY_TYPES).optional(),
  from: date.optional(),
  to: date.optional(),
});

export const addScoreSchema = z.object({
  userId: z.string().uuid(),
  delta: z.number().describe('Amount to add to the participant score (can be negative)'),
});

export type CreateChallengeInput = z.infer<typeof createChallengeSchema>;
export type UpdateChallengeInput = z.infer<typeof updateChallengeSchema>;
export type ListChallengesQuery = z.infer<typeof listChallengesQuerySchema>;
