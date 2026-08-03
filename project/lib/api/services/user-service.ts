// User management service — list users, update roles, delete users.
// Uses a custom type for the return value since we select a subset of fields.

import { prisma } from "@/lib/prisma";

export type SafeUser = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  image: string | null;
  twoFactorEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  image: true,
  twoFactorEnabled: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function getUsers(): Promise<SafeUser[]> {
  return prisma.user.findMany({
    select: userSelect,
    orderBy: { createdAt: "desc" },
  }) as Promise<SafeUser[]>;
}

export async function getUserById(id: string): Promise<SafeUser | null> {
  return prisma.user.findUnique({
    where: { id },
    select: userSelect,
  }) as Promise<SafeUser | null>;
}

export async function updateUserRole(id: string, role: string): Promise<SafeUser | null> {
  try {
    return await prisma.user.update({
      where: { id },
      data: { role },
      select: userSelect,
    }) as SafeUser;
  } catch {
    return null;
  }
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    await prisma.user.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
