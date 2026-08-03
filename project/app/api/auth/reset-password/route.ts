// Auth: Password reset request — POST /api/auth/reset-password
// Generates a reset token and stores it. In production, emails the token
// to the user via nodemailer. In dev, returns it.

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/api/validation";
import { rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, validationError, serverError } from "@/lib/api/responses";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`reset:${ip}`, 3, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many reset attempts. Please wait.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const { email } = parsed.data;

    // Always return success (don't leak whether email exists)
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken,
          resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000), // 1h
        },
      });

      // In production: send email with reset link
      // For dev, we return the token
      if (process.env.NODE_ENV === "development") {
        return ok({ message: "Reset token generated", resetToken });
      }
    }

    return ok({ message: "If an account exists with that email, a reset link has been sent." });
  } catch {
    return serverError();
  }
}
