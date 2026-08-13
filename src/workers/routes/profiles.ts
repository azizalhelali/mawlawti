import { Router } from 'itty-router'
import { ProfileService } from '../services/profile-service'
import { JWTManager } from '../../utils/jwt'
import {
  successResponse,
  validationError,
  unauthorizedError,
  forbiddenError,
  notFoundError,
  serverError,
} from '../middleware/response'
import { parseJsonBody, validate, validators } from '../middleware/validation'

interface AuthContext {
  user_id: string
  profile_id: string
}

async function getAuthContext(req: Request, jwtManager: JWTManager): Promise<AuthContext | null> {
  const authHeader = req.headers.get('Authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.slice(7)
  const payload = await jwtManager.verifyAccessToken(token)

  if (!payload || !payload.user_id || !payload.profile_id) {
    return null
  }

  return {
    user_id: payload.user_id,
    profile_id: payload.profile_id,
  }
}

export function createProfileRouter(env: any) {
  const router = Router({ base: '/api/profiles' })
  const profileService = new ProfileService(env.DB)
  const jwtManager = new JWTManager(env.JWT_SECRET)

  // GET /api/profiles - Get all user profiles
  router.get('/', async (req: Request) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const profiles = await profileService.getUserProfiles(auth.user_id)

    return successResponse({
      profiles,
      active_profile_id: auth.profile_id,
      count: profiles.length,
    })
  })

  // GET /api/profiles/current - Get current active profile
  router.get('/current', async (req: Request) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const profile = await profileService.getActiveProfile(auth.user_id)

    if (!profile) {
      return notFoundError('No active profile found')
    }

    const settings = await profileService.getProfileSettings(profile.id)

    return successResponse({
      profile,
      settings,
    })
  })

  // POST /api/profiles/switch - Switch to different profile
  router.post('/switch', async (req: Request) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const body = await parseJsonBody(req)

    if (!body || !body.profile_id) {
      return validationError('profile_id is required')
    }

    const result = await profileService.switchProfile(auth.user_id, body.profile_id)

    if (!result.success) {
      return forbiddenError(result.error || 'Failed to switch profile')
    }

    // TODO: Create new JWT token with new profile_id

    return successResponse({
      message: 'Profile switched successfully',
      profile_id: body.profile_id,
    })
  })

  // PUT /api/profiles/:profile_id/name - Update profile name
  router.put('/:profile_id/name', async (req: Request, params: any) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const body = await parseJsonBody(req)

    if (!body || !body.name) {
      return validationError('name is required')
    }

    const result = await profileService.updateProfileName(auth.user_id, params.profile_id, body.name)

    if (!result.success) {
      return serverError(result.error || 'Failed to update profile name')
    }

    return successResponse({
      message: 'Profile name updated successfully',
    })
  })

  // PUT /api/profiles/:profile_id/picture - Update profile picture
  router.put('/:profile_id/picture', async (req: Request, params: any) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const body = await parseJsonBody(req)

    if (!body || !body.picture_base64) {
      return validationError('picture_base64 is required')
    }

    const result = await profileService.updateProfilePicture(auth.user_id, params.profile_id, body.picture_base64)

    if (!result.success) {
      return serverError(result.error || 'Failed to update profile picture')
    }

    return successResponse({
      message: 'Profile picture updated successfully',
    })
  })

  // GET /api/profiles/:profile_id/settings - Get profile settings
  router.get('/:profile_id/settings', async (req: Request, params: any) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const settings = await profileService.getProfileSettings(params.profile_id)

    if (!settings) {
      return notFoundError('Profile settings not found')
    }

    return successResponse(settings)
  })

  // PUT /api/profiles/:profile_id/settings - Update profile settings
  router.put('/:profile_id/settings', async (req: Request, params: any) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const body = await parseJsonBody(req)

    if (!body) {
      return validationError('Request body is required')
    }

    const result = await profileService.updateProfileSettings(auth.user_id, params.profile_id, body)

    if (!result.success) {
      return serverError(result.error || 'Failed to update settings')
    }

    return successResponse({
      message: 'Settings updated successfully',
    })
  })

  // POST /api/profiles - Create new profile
  router.post('/', async (req: Request) => {
    const auth = await getAuthContext(req, jwtManager)

    if (!auth) {
      return unauthorizedError('Missing or invalid token')
    }

    const body = await parseJsonBody(req)

    if (!body || !body.name || !body.type) {
      return validationError('name and type (project/personal) are required')
    }

    if (!['project', 'personal'].includes(body.type)) {
      return validationError('type must be "project" or "personal"')
    }

    const result = await profileService.createProfile(auth.user_id, body.name, body.type)

    if (!result.success) {
      return validationError(result.error || 'Failed to create profile')
    }

    return successResponse(
      {
        profile_id: result.profile_id,
        message: 'Profile created successfully',
      },
      201
    )
  })

  return router
}
