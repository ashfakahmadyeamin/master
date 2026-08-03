import { prisma } from '@/lib/prisma';
import { Reveal } from '@/components/interaction/reveal';
import Link from 'next/link';
import { Calendar, ArrowLeft, Tag } from 'lucide-react';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post || !post.published) return {};
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost.findUnique({
    where: { slug: params.slug },
  });

  if (!post || !post.published) notFound();

  return (
    <article className="mx-auto max-w-3xl px-6 pt-32 pb-24">
      <Reveal>
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-secondary">
          <ArrowLeft className="h-4 w-4" /> Back to Blog
        </Link>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {post.tags.map((tag: string) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                <Tag className="h-3 w-3" /> {tag}
              </span>
            ))}
          </div>
          <h1 className="font-display text-display-md font-bold text-primary">{post.title}</h1>
          {post.publishedAt && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              {new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>
      </Reveal>

      {post.image && (
        <Reveal delay={0.2}>
          <div className="mt-8 aspect-video overflow-hidden rounded-lg shadow-premium-lg">
            <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
          </div>
        </Reveal>
      )}

      {post.excerpt && (
        <Reveal delay={0.3}>
          <p className="mt-8 text-lg font-medium text-foreground/80 italic">{post.excerpt}</p>
        </Reveal>
      )}

      <Reveal delay={0.4}>
        <div className="mt-8 prose prose-lg max-w-none text-base text-foreground/80 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </Reveal>
    </article>
  );
}
