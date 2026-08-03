// Blog post service — CRUD for blog/content management.

import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

type BlogPost = Prisma.BlogPostGetPayload<{}>;

export async function getPublishedPosts(): Promise<BlogPost[]> {
  return prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
}

export async function getAllPosts(): Promise<BlogPost[]> {
  return prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  return prisma.blogPost.findUnique({ where: { slug } });
}

export async function createPost(data: {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  published?: boolean;
  authorId?: string;
  tags?: string[];
}): Promise<BlogPost> {
  return prisma.blogPost.create({
    data: {
      ...data,
      publishedAt: data.published ? new Date() : null,
    },
  });
}

export async function updatePost(
  slug: string,
  data: Partial<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    image: string;
    published: boolean;
    tags: string[];
  }>
): Promise<BlogPost | null> {
  try {
    const updateData: Record<string, unknown> = { ...data };
    if (data.published === true) updateData.publishedAt = new Date();
    return await prisma.blogPost.update({ where: { slug }, data: updateData });
  } catch {
    return null;
  }
}

export async function deletePost(slug: string): Promise<boolean> {
  try {
    await prisma.blogPost.delete({ where: { slug } });
    return true;
  } catch {
    return false;
  }
}
