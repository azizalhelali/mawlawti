import { JWTManager } from '@utils/jwt'
import { hashPassword, verifyPassword, checkPasswordStrength } from '@utils/password'
import { dbQuery, dbQueryOne, dbExecute, generateId, getCurrentTimestamp } from '@utils/db'

export class AuthService {
  private db: D1Database
  private jwtManager: JWTManager
  private kvSessions: KVNamespace

  constructor(db: D1Database, jwtSecret: string, kvSessions: KVNamespace) {
    this.db = db
    this.jwtManager = new JWTManager(jwtSecret)
    this.kvSessions = kvSessions
  }

  async registerUser(email: string, password: string): Promise<{ success: boolean; error?: string; user_id?: string }> {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return { success: false, error: 'Invalid email format' }
    }

    // Check password strength
    const strengthCheck = checkPasswordStrength(password)
    if (!strengthCheck.isStrong) {
      return { success: false, error: `Weak password: ${strengthCheck.message}` }
    }

    // Check if user already exists
    const existing = await dbQueryOne(this.db, 'SELECT id FROM users WHERE email = ?', [email])
    if (existing.success && existing.data) {
      return { success: false, error: 'Email already registered' }
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user
    const userId = generateId()
    const now = getCurrentTimestamp()

    const result = await dbExecute(
      this.db,
      'INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [userId, email, passwordHash, now, now]
    )

    if (!result.success) {
      return { success: false, error: 'Failed to create user' }
    }

    // Auto-create default profiles (Project + Personal)
    await this.createDefaultProfiles(userId)

    return { success: true, user_id: userId }
  }

  async createDefaultProfiles(userId: string): Promise<void> {
    const profileId1 = generateId()
    const profileId2 = generateId()
    const now = getCurrentTimestamp()

    // Project profile
    await dbExecute(
      this.db,
      `INSERT INTO profiles (id, user_id, name, type, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profileId1, userId, 'المشروع', 'project', true, now, now]
    )

    // Personal profile
    await dbExecute(
      this.db,
      `INSERT INTO profiles (id, user_id, name, type, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profileId2, userId, 'الشخصي', 'personal', false, now, now]
    )

    // Create default settings for both
    await dbExecute(
      this.db,
      `INSERT INTO profile_settings (id, profile_id, created_at, updated_at)
       VALUES (?, ?, ?, ?)`,
      [generateId(), profileId1, now, now]
    )

    await dbExecute(
      this.db,
      `INSERT INTO profile_settings (id, profile_id, created_at, updated_at)
       VALUES (?, ?, ?, ?)`,
      [generateId(), profileId2, now, now]
    )
  }

  async loginWithPassword(
    email: string,
    password: string,
    ipAddress?: string
  ): Promise<{ success: boolean; error?: string; access_token?: string; refresh_token?: string }> {
    // Find user
    const userResult = await dbQueryOne(this.db, 'SELECT id, password_hash FROM users WHERE email = ?', [email])

    if (!userResult.success || !userResult.data) {
      // Log failed attempt
      if (ipAddress) {
        await this.logLoginAttempt(email, ipAddress, false)
      }
      return { success: false, error: 'Invalid credentials' }
    }

    const user = userResult.data as any

    // Verify password
    const passwordValid = await verifyPassword(password, user.password_hash)
    if (!passwordValid) {
      if (ipAddress) {
        await this.logLoginAttempt(email, ipAddress, false)
      }
      return { success: false, error: 'Invalid credentials' }
    }

    // Check rate limiting
    const rateLimitOk = await this.checkRateLimit(email, ipAddress)
    if (!rateLimitOk) {
      return { success: false, error: 'Too many login attempts. Try again later.' }
    }

    // Get active profile
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE user_id = ? AND is_active = TRUE LIMIT 1',
      [user.id]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'No active profile found' }
    }

    const profile = profileResult.data as any

    // Create tokens
    const accessToken = await this.jwtManager.createAccessToken({
      user_id: user.id,
      profile_id: profile.id,
    })

    const refreshTokenId = generateId()
    const refreshToken = await this.jwtManager.createRefreshToken({
      user_id: user.id,
      token_id: refreshTokenId,
    })

    // Store session in KV
    await this.kvSessions.put(`session:${accessToken}`, JSON.stringify({ user_id: user.id, profile_id: profile.id }), {
      expirationTtl: 15 * 60, // 15 minutes
    })

    // Update last login
    const now = getCurrentTimestamp()
    await dbExecute(this.db, 'UPDATE users SET last_login = ? WHERE id = ?', [now, user.id])

    // Log successful attempt
    if (ipAddress) {
      await this.logLoginAttempt(email, ipAddress, true)
    }

    return { success: true, access_token: accessToken, refresh_token: refreshToken }
  }

  private async logLoginAttempt(email: string, ipAddress: string, success: boolean): Promise<void> {
    // Get user ID if exists
    const userResult = await dbQueryOne(this.db, 'SELECT id FROM users WHERE email = ?', [email])

    if (userResult.success && userResult.data) {
      const user = userResult.data as any
      await dbExecute(
        this.db,
        'INSERT INTO login_attempts (id, user_id, ip_address, success, timestamp) VALUES (?, ?, ?, ?, ?)',
        [generateId(), user.id, ipAddress, success ? 1 : 0, getCurrentTimestamp()]
      )
    }
  }

  private async checkRateLimit(email: string, ipAddress?: string): Promise<boolean> {
    if (!ipAddress) return true

    const userResult = await dbQueryOne(this.db, 'SELECT id FROM users WHERE email = ?', [email])
    if (!userResult.success || !userResult.data) return true

    const user = userResult.data as any
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()

    const result = await dbQuery(
      this.db,
      `SELECT COUNT(*) as count FROM login_attempts
       WHERE user_id = ? AND ip_address = ? AND success = 0 AND timestamp > ?`,
      [user.id, ipAddress, fiveMinutesAgo]
    )

    if (result.success && result.data) {
      const count = (result.data[0] as any).count || 0
      return count < 5 // Max 5 failed attempts per 5 minutes
    }

    return true
  }

  async refreshAccessToken(refreshToken: string): Promise<{ success: boolean; error?: string; access_token?: string }> {
    const payload = await this.jwtManager.verifyRefreshToken(refreshToken)

    if (!payload || !payload.user_id) {
      return { success: false, error: 'Invalid refresh token' }
    }

    // Get active profile
    const profileResult = await dbQueryOne(
      this.db,
      'SELECT id FROM profiles WHERE user_id = ? AND is_active = TRUE LIMIT 1',
      [payload.user_id]
    )

    if (!profileResult.success || !profileResult.data) {
      return { success: false, error: 'No active profile found' }
    }

    const profile = profileResult.data as any

    const newAccessToken = await this.jwtManager.createAccessToken({
      user_id: payload.user_id,
      profile_id: profile.id,
    })

    return { success: true, access_token: newAccessToken }
  }
}
