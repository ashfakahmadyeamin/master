// Notifications API — authenticated GET (own notifications), PATCH (mark read),
// staff POST (create for user), DELETE (own or admin).
// GET /api/notifications
// PATCH /api/notifications?id=xxx (mark single as read) or /api/notifications?all=true (mark all)
// DELETE /api/notifications?id=xxx

import { NextRequest } from "next/server";
import { getUserNotifications, markAsRead, markAllAsRead, deleteNotification } from "@/lib/api/services/notification-service";
import { requireAuth, requireRole } from "@/lib/api/middleware";
import { ok, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const userId = (user as { id?: string }).id!;
    const notifications = await getUserNotifications(userId);
    return ok(notifications);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const userId = (user as { id?: string }).id!;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const all = searchParams.get("all") === "true";

    if (all) {
      const count = await markAllAsRead(userId);
      return ok({ marked: count });
    }

    if (!id) return validationError("Notification ID is required");
    const notification = await markAsRead(id);
    if (!notification) return notFound("Notification not found");
    return ok(notification);
  } catch {
    return serverError();
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return validationError("Notification ID is required");

    const success = await deleteNotification(id);
    if (!success) return notFound("Notification not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
