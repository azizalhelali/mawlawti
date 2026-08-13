import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from '@simplewebauthn/server'
import { dbQueryOne, dbExecute, generateId, getCurrentTimestamp, dbQuery } from '@utils/db'

interface PasskeyOptions {
  userId: string
  userName: string
  userDisplayName: string
  rpName: string
  rpID: string
  origin: string
}

interface PasskeyRegistration {
  userId: string
  credential_id: string
  public_key: string
  sign_count: number
  device_name?: string
}

export class WebAuthnService {
  private db: D1Database
  private rpName: string
  private rpID: string
  private origin: string

  constructor(db: D1Database, rpName: string, rpID: string, origin: string) {
    this.db = db
    this.rpName = rpName
    this.rpID = rpID
    this.origin = origin
  }

  async generateRegistrationOptions(userId: string, userName: string): Promise<any> {
    const options = generateRegistrationOptions({
      rpName: this.rpName,
      rpID: this.rpID,
      userID: Buffer.from(userId).toString('base64url'),
      userName: userName,
      userDisplayName: userName,
      attestationType: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      timeout: 60000,
      supportedAlgorithmIDs: [-7, -257], // ES256, RS256
    })

    return {
      options: options,
      // Store in KV temporarily (expire after 10 minutes)
      // The frontend will need to send this back with the response
    }
  }

  async verifyRegistrationResponse(
    userId: string,
    credential: RegistrationResponseJSON
  ): Promise<{ success: boolean; error?: string; credential_id?: string }> {
    try {
      // Get user's existing passkeys for verification
      const existingCredentialsResult = await dbQuery(
        this.db,
        'SELECT credential_id FROM passkey_credentials WHERE user_id = ?',
        [userId]
      )

      const existingCredentials = existingCredentialsResult.success
        ? existingCredentialsResult.data?.map((row: any) => ({
            id: Buffer.from(row.credential_id, 'base64url'),
            type: 'public-key' as const,
          }))
        : []

      // Verify the registration response
      const verification = await verifyRegistrationResponse({
        response: credential,
        expectedChallenge: credential.response.clientDataJSON, // Frontend should provide challenge
        expectedRPID: this.rpID,
        expectedRPName: this.rpName,
        expectedOrigin: this.origin,
        existingCredentials: existingCredentials,
      })

      if (!verification.verified || !verification.registrationInfo) {
        return { success: false, error: 'Registration verification failed' }
      }

      // Store new passkey in DB
      const credentialId = Buffer.from(verification.registrationInfo.credentialID).toString('base64url')
      const publicKey = Buffer.from(verification.registrationInfo.credentialPublicKey).toString('base64url')

      const result = await dbExecute(
        this.db,
        `INSERT INTO passkey_credentials (id, user_id, credential_id, public_key, sign_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [generateId(), userId, credentialId, publicKey, verification.registrationInfo.signCount, getCurrentTimestamp()]
      )

      if (!result.success) {
        return { success: false, error: 'Failed to store credential' }
      }

      return { success: true, credential_id: credentialId }
    } catch (error) {
      console.error('WebAuthn registration error:', error)
      return { success: false, error: String(error) }
    }
  }

  async generateAuthenticationOptions(userName: string): Promise<any> {
    const options = generateAuthenticationOptions({
      rpID: this.rpID,
      timeout: 60000,
      userVerification: 'preferred',
    })

    return { options }
  }

  async verifyAuthenticationResponse(
    userId: string,
    credential: AuthenticationResponseJSON
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Get user's passkey for verification
      const credentialResult = await dbQueryOne(
        this.db,
        `SELECT public_key, sign_count FROM passkey_credentials
         WHERE user_id = ? AND credential_id = ?`,
        [userId, Buffer.from(credential.id, 'base64url').toString('base64url')]
      )

      if (!credentialResult.success || !credentialResult.data) {
        return { success: false, error: 'Credential not found' }
      }

      const storedCredential = credentialResult.data as any

      // Verify authentication response
      const verification = await verifyAuthenticationResponse({
        response: credential,
        expectedChallenge: credential.response.clientDataJSON,
        expectedRPID: this.rpID,
        expectedOrigin: this.origin,
        credential: {
          id: credential.id,
          publicKey: Buffer.from(storedCredential.public_key, 'base64url'),
          signCount: storedCredential.sign_count,
          transports: [],
        },
      })

      if (!verification.verified) {
        return { success: false, error: 'Authentication verification failed' }
      }

      // Update sign count
      const newSignCount = verification.authenticationInfo.newSignCount
      await dbExecute(
        this.db,
        'UPDATE passkey_credentials SET sign_count = ?, last_used = ? WHERE credential_id = ?',
        [newSignCount, getCurrentTimestamp(), credential.id]
      )

      return { success: true }
    } catch (error) {
      console.error('WebAuthn authentication error:', error)
      return { success: false, error: String(error) }
    }
  }

  async getUserPasskeys(userId: string): Promise<any[]> {
    const result = await dbQuery(
      this.db,
      'SELECT id, credential_id, device_name, created_at, last_used FROM passkey_credentials WHERE user_id = ?',
      [userId]
    )

    return result.success ? result.data || [] : []
  }

  async deletePasskey(userId: string, credentialId: string): Promise<boolean> {
    const result = await dbExecute(
      this.db,
      'DELETE FROM passkey_credentials WHERE user_id = ? AND credential_id = ?',
      [userId, credentialId]
    )

    return result.success
  }
}
