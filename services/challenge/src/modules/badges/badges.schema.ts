import { z } from 'zod';

export const awardBadgeSchema = z.object({
  userId: z.string().uuid(),
  badgeCode: z.string().trim().min(1).max(50),
  challengeId: z.string().uuid().optional(),
});
