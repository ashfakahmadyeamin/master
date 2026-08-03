import { Reveal } from '@/components/interaction/reveal';
import { getLegalPage } from '@/lib/api/services/legal-service';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

const LEGAL_SLUGS = ['privacy-policy', 'terms-of-service', 'refund-policy', 'cookie-policy'];

export async function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const page = await getLegalPage(params.slug);
  if (!page) return {};
  return { title: page.title };
}

export default async function LegalPage({ params }: { params: { slug: string } }) {
  const page = await getLegalPage(params.slug);
  if (!page) notFound();

  // Simple markdown-to-HTML: convert # headings and ## subheadings
  const lines = page.content.split('\n');
  const renderedLines = lines.map((line: string, i: number) => {
    if (line.startsWith('# ')) {
      return { type: 'h1', content: line.slice(2), key: i };
    }
    if (line.startsWith('## ')) {
      return { type: 'h2', content: line.slice(3), key: i };
    }
    if (line.startsWith('- ')) {
      return { type: 'li', content: line.slice(2), key: i };
    }
    if (line.trim() === '') {
      return { type: 'spacer', content: '', key: i };
    }
    return { type: 'p', content: line, key: i };
  });

  return (
    <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-12">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Legal
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            {page.title}
          </h1>
          <p className="mt-4 text-xs text-muted-foreground">
            Last updated: {new Date(page.lastUpdated).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="space-y-3 text-base text-muted-foreground leading-relaxed">
          {renderedLines.map((line) => {
            if (line.type === 'h1') {
              return <h2 key={line.key} className="font-display text-2xl font-bold text-primary mt-8 mb-2">{line.content}</h2>;
            }
            if (line.type === 'h2') {
              return <h3 key={line.key} className="font-display text-lg font-semibold text-primary mt-6 mb-2">{line.content}</h3>;
            }
            if (line.type === 'li') {
              return <li key={line.key} className="ml-6 list-disc">{line.content}</li>;
            }
            if (line.type === 'spacer') {
              return <div key={line.key} className="h-2" />;
            }
            return <p key={line.key}>{line.content}</p>;
          })}
        </div>
      </Reveal>
    </div>
  );
}
