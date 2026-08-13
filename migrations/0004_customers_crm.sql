-- Customers (Project profile only)
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  service_type TEXT NOT NULL CHECK (service_type IN ('system_build', 'audit', 'monthly_support')),
  project_status TEXT NOT NULL DEFAULT 'new' CHECK (project_status IN ('new', 'proposal_sent', 'contracted', 'in_progress', 'completed')),
  notes TEXT,
  last_contact TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_status (profile_id, project_status),
  INDEX idx_company_name (company_name)
);

-- Customer interaction history
CREATE TABLE IF NOT EXISTS customer_interactions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('email', 'call', 'meeting', 'note')),
  description TEXT NOT NULL,
  interaction_date TEXT NOT NULL,
  created_at TEXT NOT NULL,

  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_customer_date (customer_id, interaction_date)
);

CREATE INDEX IF NOT EXISTS idx_customers_profile ON customers(profile_id);
