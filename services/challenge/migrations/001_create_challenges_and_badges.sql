-- Up Migration
CREATE TABLE challenges (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         VARCHAR(150) NOT NULL,
  description   TEXT,
  activity_type VARCHAR(20) NOT NULL DEFAULT 'other'
                CHECK (activity_type IN ('steps','hydration','meditation','exercise','sleep','nutrition','other')),
  metric        VARCHAR(10) NOT NULL DEFAULT 'count'
                CHECK (metric IN ('count','minutes','steps')),
  target_value  NUMERIC,
  scope         VARCHAR(10) NOT NULL DEFAULT 'team'
                CHECK (scope IN ('company','team')),
  team_id       UUID,
  start_date    DATE NOT NULL,
  end_date      DATE NOT NULL,
  is_cancelled  BOOLEAN NOT NULL DEFAULT false,
  created_by    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date),
  CHECK (scope = 'company' OR team_id IS NOT NULL)
);

CREATE INDEX idx_challenges_team ON challenges(team_id);
CREATE INDEX idx_challenges_dates ON challenges(start_date, end_date);

CREATE TABLE participants (
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL,
  team_id      UUID,
  display_name VARCHAR(150) NOT NULL,
  score        NUMERIC NOT NULL DEFAULT 0,
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (challenge_id, user_id)
);

CREATE INDEX idx_participants_user ON participants(user_id);
CREATE INDEX idx_participants_leaderboard ON participants(challenge_id, score DESC);

CREATE TABLE badges (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code           VARCHAR(50) NOT NULL UNIQUE,
  name           VARCHAR(100) NOT NULL,
  description    TEXT,
  rule_type      VARCHAR(30) NOT NULL
                 CHECK (rule_type IN ('streak_days','total_value','challenge_completed')),
  rule_threshold INTEGER NOT NULL
);

CREATE TABLE user_badges (
  user_id      UUID NOT NULL,
  badge_id     UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES challenges(id) ON DELETE SET NULL,
  awarded_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

-- Down Migration
DROP TABLE IF EXISTS user_badges;
DROP TABLE IF EXISTS badges;
DROP TABLE IF EXISTS participants;
DROP TABLE IF EXISTS challenges;
