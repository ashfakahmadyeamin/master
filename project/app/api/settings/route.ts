// Settings API — public GET, admin PATCH.
// GET /api/settings — returns current site settings
// PATCH /api/settings — updates settings (admin only)

import { NextRequest } from "next/server";
import { getSettings, updateSettings, type SiteSettings } from "@/lib/api/services/settings-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, validationError, serverError } from "@/lib/api/responses";

export async function GET() {
  try {
    const settings = await getSettings();
    return ok(settings);
  } catch {
    return serverError();
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;

    const body = await request.json();
    if (!body || typeof body !== "object") {
      return validationError("Invalid settings object");
    }

    const updated = await updateSettings(body as Partial<SiteSettings>);
    return ok(updated);
  } catch {
    return serverError();
  }
}
