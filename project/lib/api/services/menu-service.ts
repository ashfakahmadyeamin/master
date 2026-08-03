// Menu Item service — business logic for CRUD operations on menu items.
// Route handlers call these; services talk to Prisma; this separation
// keeps validation, auth, and data access concerns apart.

import { prisma } from "@/lib/prisma";
import type { MenuItem } from "@prisma/client";

export async function getMenuItems(filters?: {
  category?: string;
  availableOnly?: boolean;
  featuredOnly?: boolean;
}) {
  const where: Record<string, unknown> = {};
  if (filters?.category) where.category = filters.category;
  if (filters?.availableOnly) where.available = true;
  if (filters?.featuredOnly) where.featured = true;

  return prisma.menuItem.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getMenuItemById(id: string): Promise<MenuItem | null> {
  return prisma.menuItem.findUnique({ where: { id } });
}

export async function createMenuItem(data: {
  name: string;
  nameUk?: string;
  description?: string;
  price: string;
  category: string;
  image?: string;
  available?: boolean;
  featured?: boolean;
  sortOrder?: number;
}): Promise<MenuItem> {
  return prisma.menuItem.create({ data });
}

export async function updateMenuItem(
  id: string,
  data: Partial<{
    name: string;
    nameUk: string;
    description: string;
    price: string;
    category: string;
    image: string;
    available: boolean;
    featured: boolean;
    sortOrder: number;
  }>
): Promise<MenuItem | null> {
  try {
    return await prisma.menuItem.update({ where: { id }, data });
  } catch {
    return null;
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  try {
    await prisma.menuItem.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
