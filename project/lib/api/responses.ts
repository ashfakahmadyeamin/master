// API response helpers — consistent JSON shape for all API routes.
// Success: { data: T } with status 200 (or 201 for create).
// Error: { error: { message, code? } } with appropriate status.

export function ok<T>(data: T, status = 200): Response {
  return Response.json({ data }, { status });
}

export function created<T>(data: T): Response {
  return Response.json({ data }, { status: 201 });
}

export function error(message: string, status = 400, code?: string): Response {
  return Response.json(
    { error: { message, ...(code ? { code } : {}) } },
    { status }
  );
}

export function notFound(message = "Resource not found"): Response {
  return error(message, 404);
}

export function unauthorized(message = "Unauthorized"): Response {
  return error(message, 401);
}

export function forbidden(message = "Forbidden"): Response {
  return error(message, 403);
}

export function validationError(message: string): Response {
  return error(message, 422, "VALIDATION_ERROR");
}

export function serverError(message = "Internal server error"): Response {
  return error(message, 500);
}
