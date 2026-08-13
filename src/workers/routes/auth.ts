import { Router } from 'itty-router'
import { AuthService } from '../services/auth-service'
import { WebAuthnService } from '../services/webauthn-service'
import { TOTPService } from '../services/totp-service'
import { successResponse, validationError, unauthorizedError, serverError } from '../middleware/response'
import { parseJsonBody, validate, validators } from '../middleware/validation'

export function createAuthRouter(env: any) {
  const router = Router({ base: '/api/auth' })
  const authService = new AuthService(env.DB, env.JWT_SECRET, env.KV_SESSIONS)
  const webAuthnService = new WebAuthnService(env.DB, 'Mawlawti', 'mawlawti.com', 'https://mawlawti.com')
  const totpService = new TOTPService(env.DB, 'Mawlawti')

  // POST /api/auth/register
  router.post('/register', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body) {
      return validationError('Invalid request body')
    }

    // Validate input
    const validationError_result = validate(body, [
      { field: 'email', validator: validators.email },
      { field: 'password', validator: validators.password },
    ])

    if (validationError_result) {
      return validationError(validationError_result)
    }

    // Register user
    const result = await authService.registerUser(body.email, body.password)

    if (!result.success) {
      return validationError(result.error || 'Registration failed')
    }

    return successResponse(
      {
        user_id: result.user_id,
        message: 'User registered successfully. Set up Passkey in next step.',
      },
      201
    )
  })

  // POST /api/auth/login
  router.post('/login', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body) {
      return validationError('Invalid request body')
    }

    const validationError_result = validate(body, [
      { field: 'email', validator: validators.email },
      { field: 'password', validator: validators.password },
    ])

    if (validationError_result) {
      return validationError(validationError_result)
    }

    // Get client IP
    const ip = req.headers.get('CF-Connecting-IP') || 'unknown'

    const result = await authService.loginWithPassword(body.email, body.password, ip)

    if (!result.success) {
      return unauthorizedError(result.error || 'Login failed')
    }

    return successResponse(
      {
        access_token: result.access_token,
        refresh_token: result.refresh_token,
        message: 'Login successful',
      },
      200
    )
  })

  // POST /api/auth/webauthn/register-options
  router.post('/webauthn/register-options', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.user_id || !body.email) {
      return validationError('user_id and email are required')
    }

    const options = await webAuthnService.generateRegistrationOptions(body.user_id, body.email)

    return successResponse({
      options,
      message: 'Registration options generated. Save this challenge temporarily.',
    })
  })

  // POST /api/auth/webauthn/register-verify
  router.post('/webauthn/register-verify', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.user_id || !body.credential) {
      return validationError('user_id and credential are required')
    }

    const result = await webAuthnService.verifyRegistrationResponse(body.user_id, body.credential)

    if (!result.success) {
      return unauthorizedError(result.error || 'Registration verification failed')
    }

    return successResponse(
      {
        credential_id: result.credential_id,
        message: 'Passkey registered successfully',
      },
      201
    )
  })

  // POST /api/auth/webauthn/auth-options
  router.post('/webauthn/auth-options', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.email) {
      return validationError('email is required')
    }

    const options = await webAuthnService.generateAuthenticationOptions(body.email)

    return successResponse({
      options,
      message: 'Authentication options generated',
    })
  })

  // POST /api/auth/webauthn/auth-verify
  router.post('/webauthn/auth-verify', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.user_id || !body.credential) {
      return validationError('user_id and credential are required')
    }

    const result = await webAuthnService.verifyAuthenticationResponse(body.user_id, body.credential)

    if (!result.success) {
      return unauthorizedError(result.error || 'Authentication verification failed')
    }

    // Create JWT tokens (similar to password login)
    const tokens = await authService.refreshAccessToken('') // TODO: get refresh token

    return successResponse(
      {
        message: 'Authentication successful',
      },
      200
    )
  })

  // POST /api/auth/totp/generate
  router.post('/totp/generate', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.user_id || !body.email) {
      return validationError('user_id and email are required')
    }

    const result = await totpService.generateTOTPSecret(body.user_id, body.email)

    if (!result.success) {
      return serverError(result.error || 'Failed to generate TOTP')
    }

    return successResponse({
      secret: result.secret,
      qr_code: result.qrCode,
      backup_codes: result.backupCodes,
      message: 'TOTP secret generated. Scan QR code with authenticator app.',
    })
  })

  // POST /api/auth/totp/verify
  router.post('/totp/verify', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.user_id || !body.secret || !body.token || !body.backup_codes) {
      return validationError('user_id, secret, token, and backup_codes are required')
    }

    const result = await totpService.verifyAndSaveTOTP(body.user_id, body.secret, body.token, body.backup_codes)

    if (!result.success) {
      return unauthorizedError(result.error || 'TOTP verification failed')
    }

    return successResponse({
      message: '2FA enabled successfully. Save backup codes in safe place.',
    })
  })

  // POST /api/auth/refresh
  router.post('/refresh', async (req: Request) => {
    const body = await parseJsonBody(req)

    if (!body || !body.refresh_token) {
      return validationError('refresh_token is required')
    }

    const result = await authService.refreshAccessToken(body.refresh_token)

    if (!result.success) {
      return unauthorizedError(result.error || 'Token refresh failed')
    }

    return successResponse({
      access_token: result.access_token,
      message: 'Token refreshed successfully',
    })
  })

  // POST /api/auth/logout
  router.post('/logout', async (req: Request) => {
    // TODO: Invalidate session in KV
    return successResponse({
      message: 'Logged out successfully',
    })
  })

  return router
}
