// Sentry error tracking integration.
// Initialize in instrumentation.ts or at the top of next.config.js
// using @sentry/nextjs when SENTRY_DSN is configured.
//
// To enable:
// 1. npm install @sentry/nextjs
// 2. Set SENTRY_DSN in .env
// 3. Add Sentry wrapper in next.config.js
//
// For now, this provides a lightweight error boundary that logs
// errors to the console and could be wired to any error tracking service.

export type ErrorContext = {
  userId?: string;
  route?: string;
  [key: string]: unknown;
};

export function captureError(error: Error, context?: ErrorContext) {
  // Log to console in development
  if (process.env.NODE_ENV === "development") {
    console.error("[Error Capture]", error, context);
  }

  // In production, send to Sentry or other error tracking service
  if (process.env.SENTRY_DSN) {
    // When @sentry/nextjs is installed:
    // import * as Sentry from "@sentry/nextjs";
    // Sentry.captureException(error, { extra: context });
  }

  // Could also send to a custom endpoint
  if (process.env.NODE_ENV === "production") {
    fetch("/api/errors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {
      // Silent — don't throw on error reporting
    });
  }
}
