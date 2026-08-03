// Reviews API — public GET (approved only), public POST (create, moderated),
// staff PATCH (approve/reject), admin DELETE.
// GET /api/reviews
// POST /api/reviews
// PATCH /api/reviews?id=xxx (staff/admin)
// DELETE /api/reviews?id=xxx (admin)

import { NextRequest } from "next/server";
import { getApprovedReviews, getAllReviews, createReview, updateReviewApproval, deleteReview } from "@/lib/api/services/review-service";
import { createReviewSchema, updateReviewSchema } from "@/lib/api/validation";
import { requireRole, rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, created, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeUnapproved = searchParams.get("all") === "true";

    if (includeUnapproved) {
      const { error } = await requireRole("admin", "staff");
      if (error) return error;
      const reviews = await getAllReviews();
      return ok(reviews);
    }

    const reviews = await getApprovedReviews();
    return ok(reviews);
  } catch {
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`review:${ip}`, 5, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many reviews submitted. Please wait a moment.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const review = await createReview(parsed.data);
    return created(review);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("Review ID is required");

    const body = await request.json();
    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const review = await updateReviewApproval(id, parsed.data.approved);
    if (!review) return notFound("Review not found");
    return ok(review);
  } catch {
    return serverError();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("Review ID is required");

    const success = await deleteReview(id);
    if (!success) return notFound("Review not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
