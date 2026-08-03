// Notification service — user notifications with read/unread tracking.

import { prisma } from "@/lib/prisma";
import type { Notification } from "@prisma/client";

export async function getUserNotifications(userId: string): Promise<Notification[]> {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function createNotification(data: {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}): Promise<Notification> {
  return prisma.notification.create({ data });
}

export async function markAsRead(id: string): Promise<Notification | null> {
  try {
    return await prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  } catch {
    return null;
  }
}

export async function markAllAsRead(userId: string): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  return result.count;
}

export async function deleteNotification(id: string): Promise<boolean> {
  try {
    await prisma.notification.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
