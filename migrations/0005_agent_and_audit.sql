-- Agent Knowledge Base (Documents, instructions, sources per profile)
CREATE TABLE IF NOT EXISTS agent_knowledge (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('document', 'custom_instruction', 'source_reference')),
  name TEXT NOT NULL,
  content TEXT, -- For text content
  file_url TEXT, -- For R2 storage
  metadata TEXT, -- JSON: file type, size, etc
  added_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_type (profile_id, type)
);

-- Agent Learning Log (tracks improvements)
CREATE TABLE IF NOT EXISTS agent_learning_log (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  review_item_id TEXT NOT NULL,
  original_output TEXT NOT NULL,
  user_decision TEXT NOT NULL CHECK (user_decision IN ('approved', 'rejected', 'edited')),
  user_edits TEXT, -- The edited version if applicable
  user_feedback TEXT, -- Explicit reason/feedback from user
  feedback_category TEXT, -- 'tone', 'length', 'accuracy', 'approach', etc
  learned_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (review_item_id) REFERENCES review_box_items(id) ON DELETE CASCADE,
  INDEX idx_profile_learned (profile_id, learned_at)
);

-- Audit Log (all significant actions)
CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT, -- 'review_item', 'task', 'customer', 'profile', 'api_key'
  entity_id TEXT,
  changes TEXT, -- JSON: what changed
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_user_created (user_id, created_at),
  INDEX idx_profile_created (profile_id, created_at),
  INDEX idx_action (action)
);

-- Growth metrics (platform followers, engagement)
CREATE TABLE IF NOT EXISTS growth_metrics (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'x', 'email')),
  follower_count INTEGER,
  weekly_growth INTEGER,
  engagement_rate REAL,
  measured_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_measured (profile_id, measured_at),
  UNIQUE(profile_id, platform, measured_at)
);

CREATE INDEX IF NOT EXISTS idx_agent_knowledge_profile ON agent_knowledge(profile_id);
