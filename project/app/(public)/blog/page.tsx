import { prisma } from '@/lib/prisma';
import { Reveal } from '@/components/interaction/reveal';
import Link from 'next/link';
import { Calendar, ArrowRight, FileText } from 'lucide-react';
import { notFound } from 'next/navigation';

export const metadata = {
  title: 'Blog',
  description: 'Stories from Streecha — Ukrainian food, community, and culture from our church-basement kitchen in the East Village.',
  openGraph: {
    title: 'Blog · Streecha Ukrainian Kitchen',
    description: 'Ukrainian food, community, and culture.',
  },
};

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-16 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Blog
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            Stories from Streecha
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Ukrainian food, community, and culture
          </p>
        </div>
      </Reveal>

      {posts.length === 0 ? (
        <div className="rounded-lg border border-border/40 bg-card p-12 text-center">
          <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No blog posts yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post: { id: string; title: string; slug: string; excerpt: string | null; image: string | null; tags: string[]; publishedAt: Date | null }, i: number) => (
            <Reveal key={post.id} delay={i * 0.1}>
              <Link href={`/blog/${post.slug}`}>
                <article className="group h-full rounded-lg border border-border/40 bg-card p-6 shadow-premium transition-all duration-500 ease-premium hover:border-secondary/40 hover:shadow-premium-lg">
                  {post.image && (
                    <div className="mb-4 aspect-video overflow-hidden rounded-md">
                      <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="mb-2 flex items-center gap-2">
                    {post.tags.slice(0, 3).map((tag: string) => (
                      <span key={tag} className="rounded bg-muted px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-primary group-hover:text-secondary transition-colors">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                  )}
                  <div className="mt-4 flex items-center justify-between">
                    {post.publishedAt && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs font-medium text-secondary">
                      Read more <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </article>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
