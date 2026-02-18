// Constants for the application
module.exports = {
  // HTTP Status Codes (already have these, but centralizing for reference)
  STATUS_CODES: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
    SERVER_ERROR: 500
  },

  // Error Messages
  ERROR_MESSAGES: {
    NOT_AUTHORIZED: 'Not authorized to access this route',
    USER_NOT_FOUND: 'User not found',
    TASK_NOT_FOUND: 'Task not found',
    INVALID_CREDENTIALS: 'Invalid credentials',
    USER_EXISTS: 'User already exists',
    INVALID_EMAIL: 'Please provide a valid email',
    PASSWORD_TOO_SHORT: 'Password must be at least 6 characters',
    TITLE_REQUIRED: 'Please provide a task title',
    TITLE_EMPTY: 'Title cannot be empty',
    NOT_OWNER: 'Not authorized to access/modify this resource',
    EMAIL_PASSWORD_REQUIRED: 'Please provide email and password',
    TOKEN_INVALID: 'Invalid token',
    TOKEN_EXPIRED: 'Token expired',
    LOGGED_OUT: 'Logged out successfully',
    SERVER_ERROR: 'Internal server error'
  },

  // Task Priorities
  TASK_PRIORITIES: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
  },

  // Auth Providers
  AUTH_PROVIDERS: {
    LOCAL: 'local',
    GOOGLE: 'google'
  },

  // Token expiration
  TOKEN_EXPIRY: {
    JWT: '7d',
    COOKIE_DAYS: 7
  },

  // Rate Limiting
  RATE_LIMITS: {
    LOGIN: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // 5 attempts
      message: 'Too many login attempts. Please try again later.'
    },
    SIGNUP: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 3, // 3 signups
      message: 'Too many signup attempts. Please try again later.'
    }
  },

  // Validation Limits
  VALIDATION: {
    TITLE_MAX_LENGTH: 100,
    DESCRIPTION_MAX_LENGTH: 500,
    NAME_MAX_LENGTH: 100,
    PASSWORD_MIN_LENGTH: 6
  }
};
