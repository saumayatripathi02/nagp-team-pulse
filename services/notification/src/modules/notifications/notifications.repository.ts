import { pool } from '../../infrastructure/database/pool';
import {
  CreateNotificationInput,
  ListNotificationsQuery,
  NotificationType,
  UpdatePreferencesInput,
} from './notifications.schema';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata: Record<string, unknown>;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
}

export interface NotificationPreferences {
  userId: string;
  remindersEnabled: boolean;
  milestonesEnabled: boolean;
  challengeUpdatesEnabled: boolean;
  emailEnabled: boolean;
  updatedAt: Date | null;
}

const mapNotification = (r: any): Notification => ({
  id: r.id,
  userId: r.user_id,
  type: r.type,
  title: r.title,
  message: r.message,
  metadata: r.metadata ?? {},
  isRead: r.is_read,
  readAt: r.read_at,
  createdAt: r.created_at,
});

const mapPrefs = (userId: string, r?: any): NotificationPreferences => ({
  userId,
  remindersEnabled: r ? r.reminders_enabled : true,
  milestonesEnabled: r ? r.milestones_enabled : true,
  challengeUpdatesEnabled: r ? r.challenge_updates_enabled : true,
  emailEnabled: r ? r.email_enabled : false,
  updatedAt: r ? r.updated_at : null,
});

export const notificationsRepository = {
  async create(d: CreateNotificationInput): Promise<Notification> {
    const { rows } = await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, metadata)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.userId, d.type, d.title, d.message, JSON.stringify(d.metadata ?? {})],
    );
    return mapNotification(rows[0]);
  },

  async list(userId: string, q: ListNotificationsQuery): Promise<Notification[]> {
    const params: unknown[] = [userId];
    let sql = 'SELECT * FROM notifications WHERE user_id = $1';
    if (q.unreadOnly === 'true') sql += ' AND is_read = false';
    if (q.type) {
      params.push(q.type);
      sql += ` AND type = $${params.length}`;
    }
    params.push(q.limit);
    sql += ` ORDER BY created_at DESC LIMIT $${params.length}`;
    const { rows } = await pool.query(sql, params);
    return rows.map(mapNotification);
  },

  async markRead(id: string, userId: string): Promise<Notification | null> {
    const { rows } = await pool.query(
      `UPDATE notifications SET is_read = true, read_at = COALESCE(read_at, now())
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId],
    );
    return rows[0] ? mapNotification(rows[0]) : null;
  },

  async markAllRead(userId: string): Promise<number> {
    const { rowCount } = await pool.query(
      `UPDATE notifications SET is_read = true, read_at = now()
       WHERE user_id = $1 AND is_read = false`,
      [userId],
    );
    return rowCount ?? 0;
  },

  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const { rows } = await pool.query('SELECT * FROM notification_preferences WHERE user_id = $1', [userId]);
    return mapPrefs(userId, rows[0]);
  },

  async upsertPreferences(userId: string, d: UpdatePreferencesInput): Promise<NotificationPreferences> {
    const current = await this.getPreferences(userId);
    const next = {
      remindersEnabled: d.remindersEnabled ?? current.remindersEnabled,
      milestonesEnabled: d.milestonesEnabled ?? current.milestonesEnabled,
      challengeUpdatesEnabled: d.challengeUpdatesEnabled ?? current.challengeUpdatesEnabled,
      emailEnabled: d.emailEnabled ?? current.emailEnabled,
    };
    const { rows } = await pool.query(
      `INSERT INTO notification_preferences
        (user_id, reminders_enabled, milestones_enabled, challenge_updates_enabled, email_enabled, updated_at)
       VALUES ($1,$2,$3,$4,$5,now())
       ON CONFLICT (user_id) DO UPDATE SET
         reminders_enabled = EXCLUDED.reminders_enabled,
         milestones_enabled = EXCLUDED.milestones_enabled,
         challenge_updates_enabled = EXCLUDED.challenge_updates_enabled,
         email_enabled = EXCLUDED.email_enabled,
         updated_at = now()
       RETURNING *`,
      [userId, next.remindersEnabled, next.milestonesEnabled, next.challengeUpdatesEnabled, next.emailEnabled],
    );
    return mapPrefs(userId, rows[0]);
  },
};
