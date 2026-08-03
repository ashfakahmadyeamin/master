import { Reveal } from '@/components/interaction/reveal';
import { SITE } from '@/lib/constants/site';
import { MapPin, Clock, CreditCard } from 'lucide-react';
import { VisitMapClient } from '@/components/sections/visit-map-client';

export const metadata = {
  title: 'Visit Us',
  description: 'Find Streecha Ukrainian Kitchen at 33 E 7th St, New York, NY 10003. Open Friday–Sunday. Interactive map with directions.',
  openGraph: {
    title: 'Visit Us · Streecha Ukrainian Kitchen',
    description: '33 E 7th St, New York, NY 10003. Open Friday–Sunday.',
  },
};

export default function VisitPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-12 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Visit Us
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            Come Visit Streecha
          </h1>
        </div>
      </Reveal>
      <div className="grid gap-6 sm:grid-cols-3">
        <Reveal>
          <div className="rounded-lg border border-border/40 bg-card p-6 text-center shadow-premium">
            <MapPin className="mx-auto mb-3 h-6 w-6 text-secondary" />
            <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              Address
            </h3>
            <p className="text-sm text-muted-foreground">{SITE.address}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-lg border border-border/40 bg-card p-6 text-center shadow-premium">
            <Clock className="mx-auto mb-3 h-6 w-6 text-secondary" />
            <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              Hours
            </h3>
            <p className="text-sm text-muted-foreground">{SITE.hours}</p>
          </div>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="rounded-lg border border-border/40 bg-card p-6 text-center shadow-premium">
            <CreditCard className="mx-auto mb-3 h-6 w-6 text-secondary" />
            <h3 className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-secondary">
              Payment
            </h3>
            <p className="text-sm text-muted-foreground">{SITE.payment}</p>
          </div>
        </Reveal>
      </div>

      {/* Interactive Map */}
      <div className="mt-16">
        <Reveal>
          <h2 className="mb-6 font-display text-2xl font-semibold text-primary text-center">
            Find Us on the Map
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <VisitMapClient />
        </Reveal>
      </div>
    </div>
  );
}
