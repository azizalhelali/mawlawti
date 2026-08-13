import { dbQuery, dbQueryOne, dbExecute, generateId, getCurrentTimestamp } from '@utils/db'
import type { Profile } from '@types/index'

export class ProfileService {
  private db: D1Database

  constructor(db: D1Database) {
    this.db = db
  }

  async getUserProfiles(userId: string): Promise<Profile[]> {
    const result = await dbQuery(
      this.db,
      `SELECT id, user_id, name, description, profile_picture, type, is_active, created_at, updated_at
       FROM profiles WHERE user_id = ? ORDER BY created_at ASC`,
      [userId]
    )

    if (!result.success) return []

    return (result.data || []).map((row: any) => ({
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      description: row.description,
      profile_picture: row.profile_picture,
      type: row.type,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }))
  }

  async getActiveProfile(userId: string): Promise<Profile | null> {
    const result = await dbQueryOne(
      this.db,
      `SELECT id, user_id, name, description, profile_picture, type, is_active, created_at, updated_at
       FROM profiles WHERE user_id = ? AND is_active = TRUE`,
      [userId]
    )

    if (!result.success || !result.data) return null

    const row = result.data as any
    return {
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      description: row.description,
      profile_picture: row.profile_picture,
      type: row.type,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }
  }

  async switchProfile(userId: string, profileId: string): Promise<{ success: boolean; error?: string }> {
    // Verify profile belongs to user
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE id = ? AND user_id = ?',
      [profileId, userId]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'Profile not found' }
    }

    // Deactivate all other profiles
    await dbExecute(this.db, 'UPDATE profiles SET is_active = FALSE WHERE user_id = ?', [userId])

    // Activate selected profile
    const result = await dbExecute(this.db, 'UPDATE profiles SET is_active = TRUE, updated_at = ? WHERE id = ?', [
      getCurrentTimestamp(),
      profileId,
    ])

    if (!result.success) {
      return { success: false, error: 'Failed to switch profile' }
    }

    return { success: true }
  }

  async updateProfileName(
    userId: string,
    profileId: string,
    name: string
  ): Promise<{ success: boolean; error?: string }> {
    // Verify profile belongs to user
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE id = ? AND user_id = ?',
      [profileId, userId]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'Profile not found' }
    }

    const result = await dbExecute(
      this.db,
      'UPDATE profiles SET name = ?, updated_at = ? WHERE id = ?',
      [name, getCurrentTimestamp(), profileId]
    )

    if (!result.success) {
      return { success: false, error: 'Failed to update profile' }
    }

    return { success: true }
  }

  async updateProfilePicture(
    userId: string,
    profileId: string,
    pictureBase64: string
  ): Promise<{ success: boolean; error?: string }> {
    // Verify profile belongs to user
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE id = ? AND user_id = ?',
      [profileId, userId]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'Profile not found' }
    }

    // Validate base64 (max 500KB)
    if (pictureBase64.length > 500 * 1024) {
      return { success: false, error: 'Picture too large (max 500KB)' }
    }

    const result = await dbExecute(
      this.db,
      'UPDATE profiles SET profile_picture = ?, updated_at = ? WHERE id = ?',
      [pictureBase64, getCurrentTimestamp(), profileId]
    )

    if (!result.success) {
      return { success: false, error: 'Failed to update profile picture' }
    }

    return { success: true }
  }

  async getProfileSettings(profileId: string): Promise<any | null> {
    const result = await dbQueryOne(
      this.db,
      'SELECT * FROM profile_settings WHERE profile_id = ?',
      [profileId]
    )

    return result.success ? result.data : null
  }

  async updateProfileSettings(
    userId: string,
    profileId: string,
    settings: Record<string, any>
  ): Promise<{ success: boolean; error?: string }> {
    // Verify profile belongs to user
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE id = ? AND user_id = ?',
      [profileId, userId]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'Profile not found' }
    }

    // Update allowed settings
    const allowedSettings = ['dark_mode', 'font_size', 'notification_settings', 'agent_voice_tone', 'agent_enabled']
    const updateClauses: string[] = []
    const values: any[] = []

    for (const [key, value] of Object.entries(settings)) {
      if (allowedSettings.includes(key)) {
        updateClauses.push(`${key} = ?`)
        values.push(value)
      }
    }

    if (updateClauses.length === 0) {
      return { success: false, error: 'No valid settings to update' }
    }

    updateClauses.push('updated_at = ?')
    values.push(getCurrentTimestamp())
    values.push(profileId)

    const result = await dbExecute(
      this.db,
      `UPDATE profile_settings SET ${updateClauses.join(', ')} WHERE profile_id = ?`,
      values
    )

    if (!result.success) {
      return { success: false, error: 'Failed to update settings' }
    }

    return { success: true }
  }

  // Create additional profile (if user wants more than 2)
  async createProfile(
    userId: string,
    name: string,
    type: 'project' | 'personal'
  ): Promise<{ success: boolean; error?: string; profile_id?: string }> {
    // Check if profile type already exists
    const existing = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE user_id = ? AND type = ?',
      [userId, type]
    )

    if (existing.success && existing.data) {
      return { success: false, error: `${type} profile already exists` }
    }

    const profileId = generateId()
    const now = getCurrentTimestamp()

    const result = await dbExecute(
      this.db,
      `INSERT INTO profiles (id, user_id, name, type, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profileId, userId, name, type, false, now, now]
    )

    if (!result.success) {
      return { success: false, error: 'Failed to create profile' }
    }

    // Create default settings
    await dbExecute(
      this.db,
      `INSERT INTO profile_settings (id, profile_id, created_at, updated_at)
       VALUES (?, ?, ?, ?)`,
      [generateId(), profileId, now, now]
    )

    return { success: true, profile_id: profileId }
  }
}
