// Auth: Set new password — POST /api/auth/new-password
// Validates the reset token and sets a new password.

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { newPasswordSchema } from "@/lib/api/validation";
import { rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, validationError, serverError } from "@/lib/api/responses";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`newpass:${ip}`, 5, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many attempts. Please wait.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = newPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const { token, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      return validationError("Invalid or expired reset token");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return ok({ message: "Password updated successfully" });
  } catch {
    return serverError();
  }
}
