import { z } from 'zod';

export const CATEGORIES = ['steps', 'hydration', 'meditation', 'exercise', 'sleep', 'nutrition', 'other'] as const;
export const VISIBILITIES = ['private', 'team'] as const;
export const FREQUENCIES = ['daily', 'weekly'] as const;

export const createHabitSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(1000).optional(),
    category: z.enum(CATEGORIES).default('other'),
    visibility: z.enum(VISIBILITIES).default('private'),
    frequency: z.enum(FREQUENCIES).default('daily'),
    targetValue: z.number().positive().optional(),
    unit: z.string().trim().max(30).optional(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7).default([]),
  })
  .refine((d) => d.frequency !== 'weekly' || d.daysOfWeek.length > 0, {
    message: 'daysOfWeek is required for weekly habits',
    path: ['daysOfWeek'],
  });

export const updateHabitSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(1000),
    category: z.enum(CATEGORIES),
    visibility: z.enum(VISIBILITIES),
    frequency: z.enum(FREQUENCIES),
    targetValue: z.number().positive(),
    unit: z.string().trim().max(30),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });

export const habitIdParamSchema = z.object({ id: z.string().uuid() });

export const listHabitsQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  visibility: z.enum(VISIBILITIES).optional(),
  archived: z.enum(['true', 'false']).default('false'),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
export type ListHabitsQuery = z.infer<typeof listHabitsQuerySchema>;
