import { authenticator } from 'speakeasy'
import { dbQueryOne, dbExecute, generateId, getCurrentTimestamp } from '@utils/db'

export class TOTPService {
  private db: D1Database
  private appName: string

  constructor(db: D1Database, appName: string = 'Mawlawti') {
    this.db = db
    this.appName = appName
  }

  async generateTOTPSecret(
    userId: string,
    userEmail: string
  ): Promise<{
    success: boolean
    error?: string
    secret?: string
    qrCode?: string
    backupCodes?: string[]
  }> {
    try {
      const secret = authenticator.generateSecret({
        name: `${this.appName} (${userEmail})`,
        issuer: this.appName,
      })

      if (!secret.base32 || !secret.otpauth_url) {
        return { success: false, error: 'Failed to generate TOTP secret' }
      }

      // Generate backup codes
      const backupCodes = this.generateBackupCodes(8)

      // Store temporarily (will be saved after verification)
      return {
        success: true,
        secret: secret.base32,
        qrCode: secret.otpauth_url,
        backupCodes: backupCodes,
      }
    } catch (error) {
      console.error('TOTP generation error:', error)
      return { success: false, error: String(error) }
    }
  }

  async verifyAndSaveTOTP(
    userId: string,
    secret: string,
    token: string,
    backupCodes: string[]
  ): Promise<{ success: boolean; error?: string }> {
    // Verify the token
    const isValid = authenticator.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
    })

    if (!isValid) {
      return { success: false, error: 'Invalid TOTP token' }
    }

    // Save TOTP secret and backup codes
    const result = await dbExecute(
      this.db,
      `INSERT INTO totp_secrets (id, user_id, secret, backup_codes, enabled, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
       secret = ?, backup_codes = ?, enabled = ?, updated_at = ?`,
      [
        generateId(),
        userId,
        secret,
        JSON.stringify(backupCodes),
        true,
        getCurrentTimestamp(),
        // Duplicate values for UPDATE clause
        secret,
        JSON.stringify(backupCodes),
        true,
        getCurrentTimestamp(),
      ]
    )

    if (!result.success) {
      return { success: false, error: 'Failed to save TOTP secret' }
    }

    return { success: true }
  }

  async verifyTOTPToken(userId: string, token: string): Promise<{ success: boolean; error?: string }> {
    // Get user's TOTP secret
    const result = await dbQueryOne(this.db, 'SELECT secret, backup_codes FROM totp_secrets WHERE user_id = ?', [
      userId,
    ])

    if (!result.success || !result.data) {
      return { success: false, error: 'TOTP not enabled for this user' }
    }

    const totp = result.data as any

    // Check if it's a backup code
    const backupCodes = JSON.parse(totp.backup_codes) as string[]
    if (backupCodes.includes(token)) {
      // Remove used backup code
      const newBackupCodes = backupCodes.filter((code) => code !== token)
      await dbExecute(this.db, 'UPDATE totp_secrets SET backup_codes = ? WHERE user_id = ?', [
        JSON.stringify(newBackupCodes),
        userId,
      ])

      return { success: true }
    }

    // Verify TOTP token
    const isValid = authenticator.verify({
      secret: totp.secret,
      encoding: 'base32',
      token: token,
      window: 2, // Allow ±2 time steps
    })

    if (!isValid) {
      return { success: false, error: 'Invalid TOTP token' }
    }

    return { success: true }
  }

  async disableTOTP(userId: string): Promise<{ success: boolean; error?: string }> {
    const result = await dbExecute(this.db, 'UPDATE totp_secrets SET enabled = FALSE WHERE user_id = ?', [userId])

    if (!result.success) {
      return { success: false, error: 'Failed to disable TOTP' }
    }

    return { success: true }
  }

  async isTOTPEnabled(userId: string): Promise<boolean> {
    const result = await dbQueryOne(this.db, 'SELECT enabled FROM totp_secrets WHERE user_id = ?', [userId])
    return result.success && result.data ? (result.data as any).enabled : false
  }

  private generateBackupCodes(count: number): string[] {
    const codes: string[] = []
    for (let i = 0; i < count; i++) {
      const code = Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join('')
      codes.push(code.toUpperCase())
    }
    return codes
  }
}
