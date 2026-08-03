import { Reveal } from '@/components/interaction/reveal';

export const metadata = {
  title: 'Gallery',
  description: 'Photos of Streecha Ukrainian Kitchen — our food, our space, and our community in the East Village.',
  openGraph: {
    title: 'Gallery · Streecha Ukrainian Kitchen',
    description: 'Photos of our food, our space, and our community.',
  },
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-12 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Gallery
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            Moments at Streecha
          </h1>
        </div>
      </Reveal>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className="aspect-square rounded-lg border border-border/40 bg-muted/30" />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
