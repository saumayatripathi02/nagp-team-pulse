-- Up Migration
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL,
  type       VARCHAR(30) NOT NULL
             CHECK (type IN ('reminder','milestone','challenge_update','badge_awarded')),
  title      VARCHAR(150) NOT NULL,
  message    TEXT NOT NULL,
  metadata   JSONB NOT NULL DEFAULT '{}',
  is_read    BOOLEAN NOT NULL DEFAULT false,
  read_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user_created ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id) WHERE is_read = false;

CREATE TABLE notification_preferences (
  user_id                   UUID PRIMARY KEY,
  reminders_enabled         BOOLEAN NOT NULL DEFAULT true,
  milestones_enabled        BOOLEAN NOT NULL DEFAULT true,
  challenge_updates_enabled BOOLEAN NOT NULL DEFAULT true,
  email_enabled             BOOLEAN NOT NULL DEFAULT false,
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Down Migration
DROP TABLE IF EXISTS notification_preferences;
DROP TABLE IF EXISTS notifications;
