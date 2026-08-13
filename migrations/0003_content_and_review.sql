-- Review Box items (pending approval)
CREATE TABLE IF NOT EXISTS review_box_items (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('generated_content', 'engagement_reply', 'strategy_recommendation')),
  platform TEXT CHECK (platform IN ('instagram', 'x', 'email', NULL)),
  content TEXT NOT NULL,
  ai_reasoning TEXT, -- Why AI chose this approach
  metadata TEXT, -- JSON: scheduling info, etc
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'published')),
  user_edits TEXT, -- What user changed
  user_feedback TEXT, -- Why user approved/rejected/edited
  scheduled_for TEXT, -- ISO datetime
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_status (profile_id, status),
  INDEX idx_scheduled_for (scheduled_for)
);

-- Published content log
CREATE TABLE IF NOT EXISTS published_content (
  id TEXT PRIMARY KEY,
  review_item_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  platform_post_id TEXT,
  published_at TEXT NOT NULL,
  content_text TEXT NOT NULL,

  FOREIGN KEY (review_item_id) REFERENCES review_box_items(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_published (profile_id, published_at)
);

-- Engagement comments (fetched from platforms)
CREATE TABLE IF NOT EXISTS engagement_comments (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('instagram', 'x')),
  platform_post_id TEXT NOT NULL,
  comment_id TEXT NOT NULL,
  author_username TEXT NOT NULL,
  comment_text TEXT NOT NULL,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative', NULL)),
  fetched_at TEXT NOT NULL,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE(profile_id, platform, comment_id),
  INDEX idx_profile_post (profile_id, platform_post_id)
);

-- Engagement replies (AI-generated responses to comments)
CREATE TABLE IF NOT EXISTS engagement_replies (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  reply_text TEXT NOT NULL,
  ai_reasoning TEXT,
  status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'approved', 'published', 'rejected')),
  published_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (comment_id) REFERENCES engagement_comments(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_status (status)
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TEXT NOT NULL,
  due_date TEXT,
  completed_at TEXT,

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_status (profile_id, status),
  INDEX idx_due_date (due_date)
);

CREATE INDEX IF NOT EXISTS idx_review_profile ON review_box_items(profile_id);
