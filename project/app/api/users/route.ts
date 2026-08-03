// Users API — admin/staff GET, admin PATCH (role change), admin DELETE.
// GET /api/users
// PATCH /api/users?id=xxx { role: "admin"|"staff"|"customer" }
// DELETE /api/users?id=xxx

import { NextRequest } from "next/server";
import { getUsers, updateUserRole, deleteUser } from "@/lib/api/services/user-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET() {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const users = await getUsers();
    return ok(users);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, error } = await requireRole("admin");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("User ID is required");

    const body = await request.json();
    const { role } = body;
    if (!["admin", "staff", "customer"].includes(role)) {
      return validationError("Role must be admin, staff, or customer");
    }

    // Prevent self-demotion
    const currentUserId = (user as { id?: string }).id;
    if (id === currentUserId && role !== "admin") {
      return validationError("You cannot demote yourself from admin");
    }

    const updated = await updateUserRole(id, role);
    if (!updated) return notFound("User not found");
    return ok(updated);
  } catch {
    return serverError();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { user, error } = await requireRole("admin");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("User ID is required");

    // Prevent self-deletion
    const currentUserId = (user as { id?: string }).id;
    if (id === currentUserId) {
      return validationError("You cannot delete your own account");
    }

    const success = await deleteUser(id);
    if (!success) return notFound("User not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
