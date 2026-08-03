// Hand-picked review quotes from the blueprint. A Reviews page + Home
// carousel both read from this list. In a later phase these can move to
// the database (Google Places API) without touching the components.
export type Review = {
  quote: string;
  author: string;
  rating: number;
};

export const REVIEWS: Review[] = [
  {
    quote: "Cash only, church basement vibes, and the people who work there are nice.",
    author: "Google Reviewer",
    rating: 5,
  },
  {
    quote: "Vibes are crazy!! It's giving church basement!",
    author: "Google Reviewer",
    rating: 5,
  },
  {
    quote: "A taste of home, cooked with love by church volunteers.",
    author: "Google Reviewer",
    rating: 5,
  },
];
