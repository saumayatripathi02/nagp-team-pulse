import { notFound } from '../../common/errors/AppError';
import { logger } from '../../infrastructure/logger';
import { NotificationPreferences, notificationsRepository } from './notifications.repository';
import {
  CreateNotificationInput,
  ListNotificationsQuery,
  NotificationType,
  UpdatePreferencesInput,
} from './notifications.schema';

function isTypeEnabled(prefs: NotificationPreferences, type: NotificationType): boolean {
  if (type === 'reminder') return prefs.remindersEnabled;
  if (type === 'challenge_update') return prefs.challengeUpdatesEnabled;
  return prefs.milestonesEnabled; // milestone & badge_awarded
}

export const notificationsService = {
  list: (userId: string, q: ListNotificationsQuery) => notificationsRepository.list(userId, q),

  async markRead(userId: string, id: string) {
    const updated = await notificationsRepository.markRead(id, userId);
    if (!updated) throw notFound('Notification not found');
    return updated;
  },

  async markAllRead(userId: string) {
    const updated = await notificationsRepository.markAllRead(userId);
    return { updated };
  },

  getPreferences: (userId: string) => notificationsRepository.getPreferences(userId),
  updatePreferences: (userId: string, d: UpdatePreferencesInput) => notificationsRepository.upsertPreferences(userId, d),

  // Service-to-service: respects user preferences; skips if that category is disabled.
  async send(d: CreateNotificationInput) {
    const prefs = await notificationsRepository.getPreferences(d.userId);
    if (!isTypeEnabled(prefs, d.type)) {
      return { delivered: false, reason: 'disabled_by_user_preference' };
    }
    const notification = await notificationsRepository.create(d);
    if (prefs.emailEnabled) {
      logger.info({ userId: d.userId, type: d.type, title: d.title }, 'Email notification queued (dev stub)');
    }
    return { delivered: true, notification };
  },
};
