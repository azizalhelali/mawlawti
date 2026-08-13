// Response formatting middleware

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
  timestamp: string
}

export function successResponse<T>(data: T, statusCode: number = 200): Response {
  return new Response(
    JSON.stringify({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    } as ApiResponse<T>),
    {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}

export function errorResponse(code: string, message: string, statusCode: number = 400): Response {
  return new Response(
    JSON.stringify({
      success: false,
      error: { code, message },
      timestamp: new Date().toISOString(),
    } as ApiResponse),
    {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}

export function validationError(message: string): Response {
  return errorResponse('VALIDATION_ERROR', message, 400)
}

export function unauthorizedError(message: string = 'Unauthorized'): Response {
  return errorResponse('UNAUTHORIZED', message, 401)
}

export function forbiddenError(message: string = 'Forbidden'): Response {
  return errorResponse('FORBIDDEN', message, 403)
}

export function notFoundError(message: string = 'Not found'): Response {
  return errorResponse('NOT_FOUND', message, 404)
}

export function serverError(message: string = 'Internal server error'): Response {
  return errorResponse('SERVER_ERROR', message, 500)
}
