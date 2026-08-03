// Content versions API — admin/staff GET for version history.
// GET /api/versions?table=menu_items&recordId=xxx

import { NextRequest } from "next/server";
import { getVersions } from "@/lib/api/services/version-service";
import { requireRole } from "@/lib/api/middleware";
import { ok, serverError } from "@/lib/api/responses";

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const table = searchParams.get("table") ?? undefined;
    const recordId = searchParams.get("recordId") ?? undefined;

    const versions = await getVersions(table, recordId);
    return ok(versions);
  } catch {
    return serverError();
  }
}
