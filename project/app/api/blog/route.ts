// Blog posts API — public GET (published), staff GET (all), staff POST/PATCH/DELETE.
// GET /api/blog?slug=xxx (single post) or /api/blog (list)
// POST /api/blog (staff/admin)
// PATCH /api/blog?slug=xxx (staff/admin)
// DELETE /api/blog?slug=xxx (staff/admin)

import { NextRequest } from "next/server";
import { getPublishedPosts, getAllPosts, getPostBySlug, createPost, updatePost, deletePost } from "@/lib/api/services/blog-service";
import { createBlogPostSchema, updateBlogPostSchema } from "@/lib/api/validation";
import { requireRole } from "@/lib/api/middleware";
import { ok, created, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const includeDrafts = searchParams.get("all") === "true";

    if (slug) {
      const post = await getPostBySlug(slug);
      if (!post) return notFound("Post not found");
      // If post is unpublished, require staff
      if (!post.published) {
        const { error } = await requireRole("admin", "staff");
        if (error) return error;
      }
      return ok(post);
    }

    if (includeDrafts) {
      const { error } = await requireRole("admin", "staff");
      if (error) return error;
      const posts = await getAllPosts();
      return ok(posts);
    }

    const posts = await getPublishedPosts();
    return ok(posts);
  } catch {
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user, error } = await requireRole("admin", "staff");
    if (error) return error;

    const body = await request.json();
    const parsed = createBlogPostSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const post = await createPost({
      ...parsed.data,
      authorId: (user as { id?: string }).id,
    });
    return created(post);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    if (!slug) return validationError("Post slug is required");

    const body = await request.json();
    const parsed = updateBlogPostSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const post = await updatePost(slug, parsed.data);
    if (!post) return notFound("Post not found");
    return ok(post);
  } catch {
    return serverError();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    if (!slug) return validationError("Post slug is required");

    const success = await deletePost(slug);
    if (!success) return notFound("Post not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
