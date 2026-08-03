// Review service — handles review creation, approval, and retrieval.
// Reviews are publicly readable only when approved; staff approve via API.

import { prisma } from "@/lib/prisma";
import type { Review } from "@prisma/client";

export async function getApprovedReviews(): Promise<Review[]> {
  return prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllReviews(): Promise<Review[]> {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createReview(data: {
  userId?: string;
  name: string;
  rating: number;
  comment: string;
  source?: string;
}): Promise<Review> {
  return prisma.review.create({
    data: {
      userId: data.userId,
      name: data.name,
      rating: data.rating,
      comment: data.comment,
      source: data.source ?? "website",
      approved: false,
    },
  });
}

export async function updateReviewApproval(
  id: string,
  approved: boolean
): Promise<Review | null> {
  try {
    return await prisma.review.update({
      where: { id },
      data: { approved },
    });
  } catch {
    return null;
  }
}

export async function deleteReview(id: string): Promise<boolean> {
  try {
    await prisma.review.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
