-- Up Migration
CREATE TABLE habits (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id     UUID NOT NULL,
  team_id      UUID,
  title        VARCHAR(150) NOT NULL,
  description  TEXT,
  category     VARCHAR(20) NOT NULL DEFAULT 'other'
               CHECK (category IN ('steps','hydration','meditation','exercise','sleep','nutrition','other')),
  visibility   VARCHAR(10) NOT NULL DEFAULT 'private'
               CHECK (visibility IN ('private','team')),
  frequency    VARCHAR(10) NOT NULL DEFAULT 'daily'
               CHECK (frequency IN ('daily','weekly')),
  target_value NUMERIC,
  unit         VARCHAR(30),
  days_of_week SMALLINT[] NOT NULL DEFAULT '{}',
  is_archived  BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (visibility = 'private' OR team_id IS NOT NULL)
);

CREATE INDEX idx_habits_owner ON habits(owner_id);
CREATE INDEX idx_habits_team_visibility ON habits(team_id, visibility);

-- Down Migration
DROP TABLE IF EXISTS habits;
