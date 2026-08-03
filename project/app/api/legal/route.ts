// Legal pages API — public GET, admin PATCH.
// GET /api/legal?slug=privacy-policy
// GET /api/legal (all pages)
// PATCH /api/legal { slug, title, content }

import { NextRequest } from "next/server";
import { getLegalPage, getAllLegalPages, updateLegalPage } from "@/lib/api/services/legal-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const page = await getLegalPage(slug);
      if (!page) return notFound("Legal page not found");
      return ok(page);
    }

    const pages = await getAllLegalPages();
    return ok(pages);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;

    const body = await request.json();
    const { slug, title, content } = body;

    if (!slug || !title || !content) {
      return validationError("slug, title, and content are required");
    }

    const updated = await updateLegalPage(slug, title, content);
    if (!updated) return notFound("Legal page not found");
    return ok(updated);
  } catch {
    return serverError();
  }
}
