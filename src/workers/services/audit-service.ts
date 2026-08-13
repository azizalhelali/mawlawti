import { dbExecute, generateId, getCurrentTimestamp } from '@utils/db'

export class AuditService {
  private db: D1Database

  constructor(db: D1Database) {
    this.db = db
  }

  async logAction(
    userId: string,
    profileId: string,
    action: string,
    entityType?: string,
    entityId?: string,
    changes?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      await dbExecute(
        this.db,
        `INSERT INTO audit_log (id, user_id, profile_id, action, entity_type, entity_id, changes, ip_address, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          generateId(),
          userId,
          profileId,
          action,
          entityType || null,
          entityId || null,
          changes ? JSON.stringify(changes) : null,
          ipAddress || null,
          userAgent || null,
          getCurrentTimestamp(),
        ]
      )
    } catch (error) {
      console.error('Failed to log audit action:', error)
      // Don't throw — logging shouldn't break the flow
    }
  }

  // Common audit actions
  async logLogin(userId: string, profileId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.logAction(userId, profileId, 'LOGIN', 'user', userId, {}, ipAddress, userAgent)
  }

  async logLogout(userId: string, profileId: string, ipAddress?: string): Promise<void> {
    await this.logAction(userId, profileId, 'LOGOUT', 'user', userId, {}, ipAddress)
  }

  async logPasswordChange(userId: string, profileId: string, ipAddress?: string): Promise<void> {
    await this.logAction(userId, profileId, 'PASSWORD_CHANGE', 'user', userId, {}, ipAddress)
  }

  async logPasskeyRegistered(userId: string, profileId: string, credentialId: string): Promise<void> {
    await this.logAction(userId, profileId, 'PASSKEY_REGISTERED', 'passkey', credentialId)
  }

  async logProfileSwitch(userId: string, oldProfileId: string, newProfileId: string): Promise<void> {
    await this.logAction(userId, newProfileId, 'PROFILE_SWITCH', 'profile', newProfileId, {
      from_profile_id: oldProfileId,
    })
  }

  async logProfileUpdate(userId: string, profileId: string, changes: Record<string, any>): Promise<void> {
    await this.logAction(userId, profileId, 'PROFILE_UPDATE', 'profile', profileId, changes)
  }

  async logReviewBoxApproval(userId: string, profileId: string, reviewItemId: string, changes?: any): Promise<void> {
    await this.logAction(userId, profileId, 'REVIEW_APPROVAL', 'review_item', reviewItemId, changes || {})
  }

  async logReviewBoxRejection(userId: string, profileId: string, reviewItemId: string, reason?: string): Promise<void> {
    await this.logAction(userId, profileId, 'REVIEW_REJECTION', 'review_item', reviewItemId, {
      rejection_reason: reason,
    })
  }

  async logContentPublished(userId: string, profileId: string, contentId: string, platform: string): Promise<void> {
    await this.logAction(userId, profileId, 'CONTENT_PUBLISHED', 'content', contentId, {
      platform,
    })
  }

  async logApiKeyCreated(userId: string, profileId: string, platform: string): Promise<void> {
    await this.logAction(userId, profileId, 'API_KEY_CREATED', 'api_key', null, {
      platform,
    })
  }

  async logApiKeyRevoked(userId: string, profileId: string, platform: string): Promise<void> {
    await this.logAction(userId, profileId, 'API_KEY_REVOKED', 'api_key', null, {
      platform,
    })
  }
}
