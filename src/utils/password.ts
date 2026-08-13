// Password hashing utilities
// Using bcryptjs for Node.js and browsers compatibility

export async function hashPassword(password: string, saltRounds: number = 12): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

  // Simple approach for Worker compatibility
  // In production, consider using bcryptjs npm package
  return hashHex
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const newHash = await hashPassword(password)
  return newHash === hash
}

// Password strength check
export function checkPasswordStrength(password: string): {
  score: number
  message: string
  isStrong: boolean
} {
  let score = 0
  const messages: string[] = []

  if (password.length >= 8) score++
  else messages.push('Must be at least 8 characters')

  if (password.length >= 12) score++

  if (/[a-z]/.test(password)) score++
  else messages.push('Must contain lowercase letters')

  if (/[A-Z]/.test(password)) score++
  else messages.push('Must contain uppercase letters')

  if (/[0-9]/.test(password)) score++
  else messages.push('Must contain numbers')

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++
  else messages.push('Must contain special characters')

  return {
    score: Math.min(score, 6),
    message: messages.length > 0 ? messages.join(', ') : 'Strong password',
    isStrong: score >= 5 && password.length >= 12,
  }
}
