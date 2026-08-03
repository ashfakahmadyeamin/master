// Middleware helpers for API routes — auth extraction, role checking,
// and rate limiting (in-memory per-instance, sufficient for dev).

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { unauthorized, forbidden } from "@/lib/api/responses";

// Get the current session + user role from NextAuth.
export async function getSession() {
  return getServerSession(authOptions);
}

// Require authentication — returns user or 401 response.
export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    return { user: null, error: unauthorized() };
  }
  return { user: session.user, error: null };
}

// Require a specific role (or set of roles) — returns user or 401/403.
export async function requireRole(...roles: string[]) {
  const { user, error } = await requireAuth();
  if (error) return { user: null, error };
  const userRole = (user as { role?: string }).role ?? "customer";
  if (!roles.includes(userRole)) {
    return { user: null, error: forbidden("Insufficient permissions") };
  }
  return { user, error: null };
}

// Simple in-memory rate limiter — tracks requests per IP per window.
// For production, replace with a Redis-backed limiter via an edge function.
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(
  identifier: string,
  maxRequests = 100,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count };
}

// Get client IP from request headers (best-effort).
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
