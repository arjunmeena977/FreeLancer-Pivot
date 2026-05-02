/**
 * HTTP Error utility for consistent error handling
 */
export class httpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'httpError';
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Bad Request') {
    return new httpError(400, message);
  }

  static unauthorized(message = 'Unauthorized') {
    return new httpError(401, message);
  }

  static forbidden(message = 'Forbidden') {
    return new httpError(403, message);
  }

  static notFound(message = 'Not Found') {
    return new httpError(404, message);
  }

  static conflict(message = 'Conflict') {
    return new httpError(409, message);
  }

  static internalServerError(message = 'Internal Server Error') {
    return new httpError(500, message);
  }
}
