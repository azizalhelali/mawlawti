// Request validation middleware

export async function parseJsonBody(req: Request): Promise<Record<string, any> | null> {
  try {
    if (!req.body) return null
    return await req.json()
  } catch (error) {
    console.error('JSON parse error:', error)
    return null
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateRequired(value: any, fieldName: string): string | null {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return `${fieldName} is required`
  }
  return null
}

export function validateMinLength(value: string, minLength: number, fieldName: string): string | null {
  if (value.length < minLength) {
    return `${fieldName} must be at least ${minLength} characters`
  }
  return null
}

export function validateMaxLength(value: string, maxLength: number, fieldName: string): string | null {
  if (value.length > maxLength) {
    return `${fieldName} must not exceed ${maxLength} characters`
  }
  return null
}

export interface ValidationRule {
  field: string
  validator: (value: any) => string | null
}

export function validate(data: Record<string, any>, rules: ValidationRule[]): string | null {
  for (const rule of rules) {
    const value = data[rule.field]
    const error = rule.validator(value)
    if (error) return error
  }
  return null
}

// Common validators
export const validators = {
  email: (value: any) => {
    if (!value) return 'Email is required'
    if (!validateEmail(value)) return 'Invalid email format'
    return null
  },
  password: (value: any) => {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return null
  },
  name: (value: any) => {
    if (!value) return 'Name is required'
    if (value.trim().length < 2) return 'Name must be at least 2 characters'
    return null
  },
}
