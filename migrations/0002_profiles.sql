-- User Profiles (Project vs Personal)
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  profile_picture BLOB, -- Base64 encoded image
  type TEXT NOT NULL CHECK (type IN ('project', 'personal')),
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, type),
  INDEX idx_user_active (user_id, is_active)
);

-- API Keys per profile
CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('google_sheets', 'instagram', 'x', 'claude', 'meta', 'whatsapp')),
  key_name TEXT NOT NULL,
  scope TEXT, -- CSV of scopes
  last_used TEXT,
  created_at TEXT NOT NULL,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE(profile_id, platform),
  INDEX idx_profile_platform (profile_id, platform)
);

-- Profile settings/metadata
CREATE TABLE IF NOT EXISTS profile_settings (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE,
  dark_mode BOOLEAN NOT NULL DEFAULT TRUE,
  font_size TEXT NOT NULL DEFAULT 'normal' CHECK (font_size IN ('normal', 'large')),
  notification_settings TEXT NOT NULL DEFAULT '{}', -- JSON
  agent_voice_tone TEXT DEFAULT 'professional', -- مستوى النبرة المفضل
  agent_update_frequency TEXT DEFAULT 'weekly', -- يومي/أسبوعي
  agent_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_profiles_user ON profiles(user_id);
