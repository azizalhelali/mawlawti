import { JWTManager } from '@utils/jwt'

interface AuthContext {
  user_id: string
  profile_id: string
  ip_address?: string
}

export function authMiddleware(jwtManager: JWTManager) {
  return async (req: Request, env: any): Promise<AuthContext | null> => {
    const authHeader = req.headers.get('Authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.slice(7) // Remove 'Bearer ' prefix
    const payload = await jwtManager.verifyAccessToken(token)

    if (!payload || !payload.user_id || !payload.profile_id) {
      return null
    }

    // Get client IP
    const ip =
      req.headers.get('CF-Connecting-IP') ||
      req.headers.get('X-Forwarded-For')?.split(',')[0] ||
      'unknown'

    return {
      user_id: payload.user_id,
      profile_id: payload.profile_id,
      ip_address: ip,
    }
  }
}

// Require authentication middleware
export function requireAuth(handler: (req: Request, env: any, auth: AuthContext) => Promise<Response>) {
  return async (req: Request, env: any) => {
    const jwtManager = new JWTManager(env.JWT_SECRET)
    const auth = await authMiddleware(jwtManager)(req, env)

    if (!auth) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    return handler(req, env, auth)
  }
}
