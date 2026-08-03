// Location service — CRUD for restaurant locations.

import { prisma } from "@/lib/prisma";
import type { Location } from "@prisma/client";

export async function getLocations(): Promise<Location[]> {
  return prisma.location.findMany({
    orderBy: [{ isPrimary: "desc" }, { name: "asc" }],
  });
}

export async function getPrimaryLocation(): Promise<Location | null> {
  return prisma.location.findFirst({
    where: { isPrimary: true },
  });
}

export async function createLocation(data: {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone?: string;
  email?: string;
  hours?: Record<string, string>;
  latitude?: number;
  longitude?: number;
  isPrimary?: boolean;
}): Promise<Location> {
  // If new location is primary, unset any existing primary
  if (data.isPrimary) {
    await prisma.location.updateMany({
      where: { isPrimary: true },
      data: { isPrimary: false },
    });
  }
  return prisma.location.create({ data });
}

export async function updateLocation(
  id: string,
  data: Partial<{
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    email: string;
    hours: Record<string, string>;
    latitude: number;
    longitude: number;
    isPrimary: boolean;
  }>
): Promise<Location | null> {
  try {
    if (data.isPrimary) {
      await prisma.location.updateMany({
        where: { isPrimary: true },
        data: { isPrimary: false },
      });
    }
    return await prisma.location.update({ where: { id }, data });
  } catch {
    return null;
  }
}

export async function deleteLocation(id: string): Promise<boolean> {
  try {
    await prisma.location.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
