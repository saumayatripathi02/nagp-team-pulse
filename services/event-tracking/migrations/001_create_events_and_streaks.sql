-- Up Migration
CREATE TABLE activity_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL,
  team_id         UUID,
  habit_id        UUID,
  challenge_id    UUID,
  activity_type   VARCHAR(20) NOT NULL DEFAULT 'other'
                  CHECK (activity_type IN ('steps','hydration','meditation','exercise','sleep','nutrition','other')),
  value           NUMERIC NOT NULL DEFAULT 1 CHECK (value > 0),
  occurred_on     DATE NOT NULL,
  note            VARCHAR(500),
  client_event_id VARCHAR(100),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at    TIMESTAMPTZ,
  UNIQUE (user_id, client_event_id)
);

CREATE INDEX idx_events_user_date ON activity_events(user_id, occurred_on DESC);
CREATE INDEX idx_events_user_habit ON activity_events(user_id, habit_id, occurred_on);
CREATE INDEX idx_events_unpublished ON activity_events(created_at) WHERE published_at IS NULL;

CREATE TABLE streaks (
  user_id           UUID NOT NULL,
  habit_id          UUID NOT NULL,
  current_streak    INTEGER NOT NULL DEFAULT 0,
  longest_streak    INTEGER NOT NULL DEFAULT 0,
  last_completed_on DATE NOT NULL,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, habit_id)
);

-- Down Migration
DROP TABLE IF EXISTS streaks;
DROP TABLE IF EXISTS activity_events;
