import { Reveal } from '@/components/interaction/reveal';
import { MENU } from '@/lib/constants/menu';

export const metadata = {
  title: 'Menu',
  description: 'Explore our hand-made Ukrainian dishes — borshcht, varenyky, holubtsi, deruny and more. Cash only, Friday–Sunday, $10–20 per person.',
  openGraph: {
    title: 'Menu · Streecha Ukrainian Kitchen',
    description: 'Hand-made Ukrainian dishes — borshcht, varenyky, holubtsi and more.',
  },
};

export default function MenuPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <Reveal>
        <div className="mb-16 text-center">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-secondary">
            Our Menu
          </p>
          <h1 className="font-display text-display-lg font-bold text-primary">
            Ukrainian Kitchen
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Cash only · Friday–Sunday only · $10–20 per person
          </p>
        </div>
      </Reveal>

      <div className="space-y-16">
        {MENU.map((category, ci) => (
          <Reveal key={category.id} delay={ci * 0.05}>
            <div>
              <h2 className="mb-6 font-display text-2xl font-semibold text-primary">
                {category.label}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {category.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-4 border-b border-border/40 pb-4"
                  >
                    <div>
                      <h3 className="font-medium text-foreground">{item.name}</h3>
                      {item.nameUk && (
                        <p className="font-mono text-xs text-muted-foreground">
                          {item.nameUk}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                    </div>
                    {item.price && (
                      <span className="whitespace-nowrap font-mono text-sm text-secondary">
                        {item.price}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
