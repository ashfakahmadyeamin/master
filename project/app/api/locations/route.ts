// Locations API — public GET, staff POST/PATCH/DELETE.
// GET /api/locations
// POST /api/locations (staff/admin)
// PATCH /api/locations?id=xxx (staff/admin)
// DELETE /api/locations?id=xxx (staff/admin)

import { NextRequest } from "next/server";
import { getLocations, createLocation, updateLocation, deleteLocation } from "@/lib/api/services/location-service";
import { createLocationSchema, updateLocationSchema } from "@/lib/api/validation";
import { requireRole } from "@/lib/api/middleware";
import { ok, created, validationError, notFound, serverError } from "@/lib/api/responses";

export async function GET() {
  try {
    const locations = await getLocations();
    return ok(locations);
  } catch {
    return serverError();
  }
}

export async function POST(request: NextRequest) {
  try {
    const { error } = await requireRole("admin", "staff");
    if (error) return error;

    const body = await request.json();
    const parsed = createLocationSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const location = await createLocation(parsed.data);
    return created(location);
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
    if (!id) return validationError("Location ID is required");

    const body = await request.json();
    const parsed = updateLocationSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input");
    }

    const location = await updateLocation(id, parsed.data);
    if (!location) return notFound("Location not found");
    return ok(location);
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
    if (!id) return validationError("Location ID is required");

    const success = await deleteLocation(id);
    if (!success) return notFound("Location not found");
    return ok({ success: true });
  } catch {
    return serverError();
  }
}
