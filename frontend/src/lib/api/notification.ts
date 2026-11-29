import { API_URLS, request } from './http';

export type NotificationType = 'reminder' | 'milestone' | 'challenge_update' | 'badge_awarded';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreferences {
  userId: string;
  remindersEnabled: boolean;
  milestonesEnabled: boolean;
  challengeUpdatesEnabled: boolean;
  emailEnabled: boolean;
}

const base = API_URLS.notification;

export const notificationApi = {
  list: (token: string, unreadOnly = false) =>
    request<Notification[]>(base, `/notifications?unreadOnly=${unreadOnly}`, { token }),

  markRead: (token: string, id: string) =>
    request<Notification>(base, `/notifications/${id}/read`, { method: 'PATCH', token }),

  markAllRead: (token: string) =>
    request<{ updated: number }>(base, '/notifications/read-all', { method: 'POST', token }),

  getPreferences: (token: string) =>
    request<NotificationPreferences>(base, '/notifications/preferences', { token }),

  updatePreferences: (token: string, payload: Partial<Omit<NotificationPreferences, 'userId'>>) =>
    request<NotificationPreferences>(base, '/notifications/preferences', {
      method: 'PATCH',
      token,
      body: JSON.stringify(payload),
    }),
};
