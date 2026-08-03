// Auth: Sign up — POST /api/auth/signup
// Creates a new user with email + hashed password. Email verification
// token is generated (emailed in production via nodemailer; logged in dev).

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/api/validation";
import { rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, created, validationError, serverError } from "@/lib/api/responses";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`signup:${ip}`, 5, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many sign-up attempts. Please wait.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = signUpSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const { name, email, password } = parsed.data;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return validationError("An account with this email already exists");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Generate email verification token
    const verifyToken = crypto.randomBytes(32).toString("hex");

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "customer",
        // Store verification token — in production, email this to the user
        resetToken: verifyToken,
        resetTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
      },
      select: { id: true, name: true, email: true, role: true },
    });

    // In production, send verification email via nodemailer
    // For now, return the token (dev only — remove in production)
    return created({ ...user, verifyToken: process.env.NODE_ENV === "development" ? verifyToken : undefined });
  } catch {
    return serverError();
  }
}
