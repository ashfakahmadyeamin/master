// Menu items API — public GET (available items), staff POST/PATCH/DELETE.
// GET /api/menu?category=soups&featured=true
// POST /api/menu (staff/admin)
// PATCH /api/menu/:id (staff/admin)
// DELETE /api/menu/:id (staff/admin)

import { NextRequest } from "next/server";
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from "@/lib/api/services/menu-service";
import { createMenuItemSchema, updateMenuItemSchema } from "@/lib/api/validation";
import { requireRole, rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, created, validationError, notFound, serverError, forbidden } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const featured = searchParams.get("featured") === "true";
    const availableOnly = searchParams.get("available") !== "false";

    const items = await getMenuItems({ category, featuredOnly: featured, availableOnly });
    return ok(items);
  } catch {
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user, error } = await requireRole("admin", "staff");
    if (error) return error;

    const body = await request.json();
    const parsed = createMenuItemSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const item = await createMenuItem(parsed.data);
    return created(item);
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
    if (!id) return validationError("Item ID is required");

    const body = await request.json();
    const parsed = updateMenuItemSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const item = await updateMenuItem(id, parsed.data);
    if (!item) return notFound("Menu item not found");
    return ok(item);
  } catch {
    return serverError();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("Item ID is required");

    const success = await deleteMenuItem(id);
    if (!success) return notFound("Menu item not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
