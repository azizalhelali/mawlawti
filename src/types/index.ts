// User & Authentication
export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
  last_login?: string
}

export interface Profile {
  id: string
  user_id: string
  name: string
  description?: string
  profile_picture?: string // Base64
  type: 'project' | 'personal'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthSession {
  user_id: string
  profile_id: string
  token: string
  refresh_token: string
  expires_at: number
}

// Passkey/WebAuthn
export interface PasskeyCredential {
  id: string
  user_id: string
  credential_id: string // Base64 encoded
  public_key: string // Base64 encoded
  sign_count: number
  transports?: AuthenticatorTransport[]
  created_at: string
  last_used?: string
  device_name?: string
}

// API Keys & Integrations
export interface APIKey {
  id: string
  user_id: string
  profile_id: string
  platform: 'google_sheets' | 'instagram' | 'x' | 'claude'
  key_name: string
  // Actual secret stored in Cloudflare Secrets, not in DB
  encrypted_token?: string
  scope?: string[]
  last_used?: string
  created_at: string
}

// Content & Review Box
export interface ReviewBoxItem {
  id: string
  profile_id: string
  type: 'generated_content' | 'engagement_reply' | 'strategy_recommendation'
  platform?: 'instagram' | 'x' | 'email'
  content: string
  ai_reasoning?: string // Why the AI chose this approach
  metadata?: Record<string, any>
  status: 'pending' | 'approved' | 'rejected' | 'published'
  user_edits?: string
  user_feedback?: string // Why user approved/rejected/edited
  scheduled_for?: string // ISO datetime for publishing
  created_at: string
  updated_at: string
}

// Tasks
export interface Task {
  id: string
  profile_id: string
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed'
  priority: 'low' | 'medium' | 'high'
  created_at: string
  due_date?: string
  completed_at?: string
}

// Engagement (Comments/Replies)
export interface EngagementComment {
  id: string
  profile_id: string
  platform: 'instagram' | 'x'
  platform_post_id: string
  comment_id: string
  author_username: string
  comment_text: string
  sentiment?: 'positive' | 'neutral' | 'negative'
  fetched_at: string
}

export interface EngagementReply {
  id: string
  comment_id: string // References EngagementComment
  profile_id: string
  platform: 'instagram' | 'x'
  reply_text: string
  ai_reasoning?: string
  status: 'pending_approval' | 'approved' | 'published' | 'rejected'
  published_at?: string
  created_at: string
}

// Audit Log
export interface AuditLog {
  id: string
  user_id: string
  profile_id: string
  action: string
  entity_type?: string
  entity_id?: string
  changes?: Record<string, any>
  ip_address?: string
  user_agent?: string
  created_at: string
}

// Customer/CRM (Project profile only)
export interface Customer {
  id: string
  user_id: string
  profile_id: string // Must be 'project' profile
  company_name: string
  contact_name: string
  contact_email: string
  contact_phone?: string
  service_type: 'system_build' | 'audit' | 'monthly_support'
  project_status: 'new' | 'proposal_sent' | 'contracted' | 'in_progress' | 'completed'
  notes?: string
  last_contact?: string
  created_at: string
  updated_at: string
}

// Growth Agent Knowledge
export interface AgentKnowledgeBase {
  id: string
  profile_id: string
  type: 'document' | 'custom_instruction' | 'source_reference'
  name: string
  content?: string // For text/instructions
  file_url?: string // For R2 documents
  added_at: string
}

// Learning Log (for agent improvement)
export interface AgentLearningLog {
  id: string
  profile_id: string
  review_item_id: string // References ReviewBoxItem
  original_output: string
  user_decision: 'approved' | 'rejected' | 'edited'
  user_edits?: string
  user_feedback?: string
  reason_tagged?: boolean // If user provided explicit reason
  learned_at: string
}

// Common response types
export type APIResponse<T> = {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

export type ListResponse<T> = {
  items: T[]
  total: number
  page: number
  page_size: number
}
