import { Reveal } from '@/components/interaction/reveal';
import { REVIEWS } from '@/lib/constants/reviews';
import { Star } from 'lucide-react';

export const metadata = {
  title: 'Reviews',
  description: 'Read what our customers say about Streecha Ukrainian Kitchen — rated 4.7 stars with 700+ reviews.',
  openGraph: {
    title: 'Reviews · Streecha Ukrainian Kitchen',
    description: 'Rated 4.7 stars with 700+ reviews from our community.',
  },
};

export default function ReviewsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-12 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Reviews
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            What People Say
          </h1>
        </div>
      </Reveal>
      <div className="space-y-6">
        {REVIEWS.map((review, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <blockquote className="rounded-lg border border-border/40 bg-card p-6 shadow-premium">
              <div className="mb-3 flex gap-1">
                {Array.from({ length: review.rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-secondary text-secondary" />
                ))}
              </div>
              <p className="text-base text-foreground/80">
                &ldquo;{review.quote}&rdquo;
              </p>
              <footer className="mt-4 font-mono text-xs text-secondary">
                — {review.author}
              </footer>
            </blockquote>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
