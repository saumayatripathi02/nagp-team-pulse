import { z } from 'zod';

export const NOTIFICATION_TYPES = ['reminder', 'milestone', 'challenge_update', 'badge_awarded'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const listNotificationsQuerySchema = z.object({
  unreadOnly: z.enum(['true', 'false']).default('false'),
  type: z.enum(NOTIFICATION_TYPES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const notificationIdParamSchema = z.object({ id: z.string().uuid() });

export const updatePreferencesSchema = z
  .object({
    remindersEnabled: z.boolean(),
    milestonesEnabled: z.boolean(),
    challengeUpdatesEnabled: z.boolean(),
    emailEnabled: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'At least one field is required' });

export const createNotificationSchema = z.object({
  userId: z.string().uuid(),
  type: z.enum(NOTIFICATION_TYPES),
  title: z.string().trim().min(1).max(150),
  message: z.string().trim().min(1).max(2000),
  metadata: z.record(z.unknown()).optional(),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
