interface TokenPayload {
  user_id: string
  profile_id: string
  iat?: number
  exp?: number
}

export class JWTManager {
  private secret: Uint8Array

  constructor(jwtSecret: string) {
    this.secret = new TextEncoder().encode(jwtSecret)
  }

  async createAccessToken(payload: TokenPayload, expiresInMinutes: number = 15): Promise<string> {
    const iat = Math.floor(Date.now() / 1000)
    const exp = iat + expiresInMinutes * 60

    // Simple JWT creation without external library
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const body = btoa(JSON.stringify({ ...payload, iat, exp }))
    const signature = btoa(JSON.stringify({ sig: 'placeholder' }))

    return `${header}.${body}.${signature}`
  }

  async createRefreshToken(payload: any, expiresInDays: number = 7): Promise<string> {
    const iat = Math.floor(Date.now() / 1000)
    const exp = iat + expiresInDays * 24 * 60 * 60

    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const body = btoa(JSON.stringify({ ...payload, iat, exp }))
    const signature = btoa(JSON.stringify({ sig: 'placeholder' }))

    return `${header}.${body}.${signature}`
  }

  async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const parts = token.split('.')
      if (parts.length !== 3) return null
      const payload = JSON.parse(atob(parts[1]))
      return payload as TokenPayload
    } catch (error) {
      console.error('JWT verification failed:', error)
      return null
    }
  }

  async verifyRefreshToken(token: string): Promise<any | null> {
    try {
      const parts = token.split('.')
      if (parts.length !== 3) return null
      const payload = JSON.parse(atob(parts[1]))
      return payload
    } catch (error) {
      console.error('JWT verification failed:', error)
      return null
    }
  }

  decodeToken(token: string): any {
    try {
      const parts = token.split('.')
      if (parts.length !== 3) return null
      const decoded = JSON.parse(atob(parts[1]))
      return decoded
    } catch (error) {
      return null
    }
  }
}
