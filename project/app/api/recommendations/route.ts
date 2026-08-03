// Product views API — POST records a menu item view for recommendations.
// GET /api/recommendations?menuItemId=xxx returns related items.
// GET /api/recommendations?sessionId=xxx returns personalized recommendations.

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, validationError, serverError } from "@/lib/api/responses";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// POST — record a product view
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { menuItemId, sessionId, userId } = body;

    if (!menuItemId) return validationError("menuItemId is required");

    const client = getClient();
    const id = `pv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await client.from("product_views").insert({
      id,
      menuItemId,
      sessionId: sessionId ?? null,
      userId: userId ?? null,
    });

    return ok({ recorded: true });
  } catch {
    return serverError();
  }
}

// GET — recommendations based on "customers also viewed" logic
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const menuItemId = searchParams.get("menuItemId");
    const sessionId = searchParams.get("sessionId");

    if (menuItemId) {
      // Find other menu items viewed by users who also viewed this item
      const client = getClient();

      // Get sessions/users who viewed this item
      const { data: coViewers } = await client
        .from("product_views")
        .select("sessionId, userId")
        .eq("menuItemId", menuItemId)
        .limit(100);

      if (!coViewers || coViewers.length === 0) {
        // No co-view data — return items in the same category
        const currentItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
        if (!currentItem) return ok([]);

        const related = await prisma.menuItem.findMany({
          where: {
            category: currentItem.category,
            id: { not: menuItemId },
            available: true,
          },
          take: 4,
          orderBy: { sortOrder: "asc" },
        });
        return ok(related);
      }

      // Get other items viewed by those co-viewers
      const sessionIds = coViewers.map((v: { sessionId: string | null }) => v.sessionId).filter(Boolean) as string[];
      const userIds = coViewers.map((v: { userId: string | null }) => v.userId).filter(Boolean) as string[];

      let coViewedQuery = client
        .from("product_views")
        .select("menuItemId")
        .neq("menuItemId", menuItemId)
        .limit(200);

      if (sessionIds.length > 0) {
        coViewedQuery = coViewedQuery.in("sessionId", sessionIds);
      }

      const { data: coViewedItems } = await coViewedQuery;

      if (!coViewedItems || coViewedItems.length === 0) {
        // Fall back to same-category items
        const currentItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
        if (!currentItem) return ok([]);

        const related = await prisma.menuItem.findMany({
          where: {
            category: currentItem.category,
            id: { not: menuItemId },
            available: true,
          },
          take: 4,
          orderBy: { sortOrder: "asc" },
        });
        return ok(related);
      }

      // Count frequency of co-viewed items
      const freq: Record<string, number> = {};
      for (const v of coViewedItems) {
        freq[v.menuItemId] = (freq[v.menuItemId] ?? 0) + 1;
      }

      // Get top 4 most co-viewed items
      const topIds = Object.entries(freq)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([id]) => id);

      if (topIds.length === 0) return ok([]);

      const recommended = await prisma.menuItem.findMany({
        where: { id: { in: topIds }, available: true },
      });

      // Sort by frequency
      const sorted = topIds
        .map((id) => recommended.find((m: { id: string }) => m.id === id))
        .filter(Boolean);

      return ok(sorted);
    }

    if (sessionId) {
      // Get items this session hasn't viewed yet, sorted by popularity
      const client = getClient();
      const { data: viewedItems } = await client
        .from("product_views")
        .select("menuItemId")
        .eq("sessionId", sessionId);

      const viewedIds = (viewedItems ?? []).map((v: { menuItemId: string }) => v.menuItemId);

      // Get most-viewed items not yet viewed by this session
      const { data: popular } = await client
        .from("product_views")
        .select("menuItemId")
        .limit(500);

      if (!popular || popular.length === 0) {
        // Return featured items as fallback
        const featured = await prisma.menuItem.findMany({
          where: { featured: true, available: true },
          take: 4,
        });
        return ok(featured);
      }

      const freq: Record<string, number> = {};
      for (const v of popular) {
        if (!viewedIds.includes(v.menuItemId)) {
          freq[v.menuItemId] = (freq[v.menuItemId] ?? 0) + 1;
        }
      }

      const topIds = Object.entries(freq)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([id]) => id);

      if (topIds.length === 0) {
        const featured = await prisma.menuItem.findMany({
          where: { featured: true, available: true },
          take: 4,
        });
        return ok(featured);
      }

      const recommended = await prisma.menuItem.findMany({
        where: { id: { in: topIds }, available: true },
      });
      return ok(recommended);
    }

    // Default — return featured items
    const featured = await prisma.menuItem.findMany({
      where: { featured: true, available: true },
      take: 4,
    });
    return ok(featured);
  } catch {
    return serverError();
  }
}
