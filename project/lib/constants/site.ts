// Central place for restaurant info used across the site. Keeping these
// here means a change (e.g. new hours) only touches one file.
export const SITE = {
  name: "Streecha Ukrainian Kitchen",
  nameUk: "Стріча Українська Кухня",
  tagline: "Ukrainian Soul, Cooked with Love",
  // "Стріча" means "a meeting" in Ukrainian — the heart of the story.
  meaning: "Стріча — a meeting place for Ukrainian food & community",
  address: "33 E 7th St, New York, NY 10003, USA",
  hours: "Friday – Sunday only",
  payment: "Cash only",
  rating: 4.7,
  reviewCount: 700,
  priceRange: "$10–20 per person",
  social: {
    instagram: "https://instagram.com/streecha",
    facebook: "https://facebook.com/streecha",
  },
} as const;
