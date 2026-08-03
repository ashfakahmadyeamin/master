// Search API — GET /api/search?q=query
// Fuzzy search across menu items, blog posts, and static pages.
// Uses PostgreSQL ILIKE for simple fuzzy matching (no external search service needed).

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, serverError } from "@/lib/api/responses";

type SearchResult = {
  type: "menu" | "blog" | "page";
  id: string;
  title: string;
  subtitle?: string;
  href: string;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();

    if (!q || q.length < 2) {
      return ok([]);
    }

    const pattern = `%${q}%`;
    const results: SearchResult[] = [];

    // Search menu items
    const menuItems = await prisma.menuItem.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { nameUk: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { category: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 5,
    });
    for (const item of menuItems) {
      results.push({
        type: "menu",
        id: item.id,
        title: item.name,
        subtitle: item.nameUk ?? item.category,
        href: "/menu",
      });
    }

    // Search blog posts
    const posts = await prisma.blogPost.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { excerpt: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 5,
    });
    for (const post of posts) {
      results.push({
        type: "blog",
        id: post.id,
        title: post.title,
        subtitle: post.excerpt ?? undefined,
        href: `/blog/${post.slug}`,
      });
    }

    // Search static pages
    const pages = [
      { title: "Home", href: "/", keywords: ["home", "main", "streecha"] },
      { title: "Menu", href: "/menu", keywords: ["menu", "food", "order", "dishes"] },
      { title: "Our Story", href: "/story", keywords: ["story", "about", "history", "ukrainian"] },
      { title: "Gallery", href: "/gallery", keywords: ["gallery", "photos", "images"] },
      { title: "Reviews", href: "/reviews", keywords: ["reviews", "testimonials", "ratings"] },
      { title: "Visit Us", href: "/visit", keywords: ["visit", "location", "address", "hours", "directions", "map"] },
    ];
    for (const page of pages) {
      if (page.keywords.some((kw) => kw.includes(q.toLowerCase()) || q.toLowerCase().includes(kw))) {
        results.push({
          type: "page",
          id: page.href,
          title: page.title,
          href: page.href,
        });
      }
    }

    return ok(results.slice(0, 12));
  } catch {
    return serverError();
  }
}
