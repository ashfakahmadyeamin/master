import { Reveal } from '@/components/interaction/reveal';
import { SITE } from '@/lib/constants/site';

export const metadata = {
  title: 'Our Story',
  description: 'Стріча means "a meeting" — learn how Streecha became a church-basement kitchen in the East Village, run by volunteers cooking Ukrainian soul food with love.',
  openGraph: {
    title: 'Our Story · Streecha Ukrainian Kitchen',
    description: 'A meeting place for Ukrainian food and community in the East Village.',
  },
};

export default function StoryPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-12 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Our Story
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            Стріча — A Meeting
          </h1>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="space-y-6 text-base text-muted-foreground">
          <p>
            {SITE.meaning}. We are a church-basement kitchen in the East
            Village, run by volunteers who cook the food of their homeland
            with love.
          </p>
          <p>
            Every bowl of borshcht, every varenyk, every holubtsi is made by
            hand — just like at home. Our recipes have been passed down through
            generations, carried across oceans, and shared with our community
            in New York City.
          </p>
          <p>
            We open our doors Friday through Sunday. Bring cash, bring friends,
            and bring an appetite for Ukrainian soul food.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
