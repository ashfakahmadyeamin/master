import { Hero } from '@/components/sections/hero';
import { Reveal } from '@/components/interaction/reveal';
import { SITE } from '@/lib/constants/site';
import { MENU } from '@/lib/constants/menu';
import { REVIEWS } from '@/lib/constants/reviews';
import { ReviewsCarousel } from '@/components/sections/reviews-carousel';
import { RecommendedItems } from '@/components/sections/recommended-items';
import Link from 'next/link';
import { ArrowRight, UtensilsCrossed, Heart, Users } from 'lucide-react';

export default function Home() {
  const signatureDishes = MENU.flatMap((cat) => cat.items).slice(0, 4);

  return (
    <>
      <Hero />

      {/* Signature dishes preview */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal>
          <div className="mb-12 text-center">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
              From Our Kitchen
            </p>
            <h2 className="font-display text-display-md font-bold text-primary">
              Signature Dishes
            </h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {signatureDishes.map((dish, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="group rounded-lg border border-border/40 bg-card p-6 shadow-premium transition-all duration-500 ease-premium hover:border-secondary/40 hover:shadow-premium-lg">
                <div className="mb-4 flex h-32 items-center justify-center rounded-md bg-muted/40">
                  <UtensilsCrossed className="h-10 w-10 text-secondary/40 transition-transform duration-500 group-hover:scale-110" />
                </div>
                <h3 className="font-display text-lg font-semibold text-primary">
                  {dish.name}
                </h3>
                {dish.nameUk && (
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {dish.nameUk}
                  </p>
                )}
                <p className="mt-3 text-sm text-secondary">{dish.price}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.4}>
          <div className="mt-10 text-center">
            <Link
              href="/menu"
              className="btn-base group border border-secondary/60 text-secondary hover:border-secondary hover:bg-secondary/10 hover:shadow-glow-sm h-12 px-8 text-sm rounded-lg"
            >
              View Full Menu
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* AI Recommendations */}
      <section className="mx-auto max-w-7xl px-6 pb-12">
        <Reveal>
          <RecommendedItems />
        </Reveal>
      </section>

      {/* Our story teaser */}
      <section className="relative overflow-hidden border-y border-border/40 bg-muted/20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
          <Reveal>
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
                Our Story
              </p>
              <h2 className="font-display text-display-md font-bold text-primary">
                A Meeting Place for Ukrainian Food & Community
              </h2>
              <p className="mt-6 text-base text-muted-foreground">
                {SITE.meaning}. We are a church-basement kitchen in the East
                Village, run by volunteers who cook the food of their homeland
                with love. Every bowl of borshcht and every varenyk is made by
                hand, just like at home.
              </p>
              <div className="mt-8 flex flex-wrap gap-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Heart className="h-4 w-4 text-secondary" />
                  Cooked with love
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4 text-secondary" />
                  Volunteer-run
                </div>
              </div>
              <Link
                href="/story"
                className="btn-base group mt-8 bg-primary text-primary-foreground border border-primary hover:bg-primary/90 hover:shadow-glow-sm h-12 px-8 text-sm rounded-lg"
              >
                Read Our Story
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg shadow-premium-lg">
              <div className="absolute inset-0 bg-gradient-to-br from-navy/30 via-secondary/20 to-garnet/20" />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="font-display text-6xl font-bold text-primary/20">
                  Стріча
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Reviews carousel */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal>
          <div className="mb-12 text-center">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
              What People Say
            </p>
            <h2 className="font-display text-display-md font-bold text-primary">
              Reviews
            </h2>
          </div>
        </Reveal>
        <ReviewsCarousel />
      </section>
    </>
  );
}
