import { SITE } from "@/lib/constants/site";

export function RestaurantJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE.name,
    description: SITE.meaning,
    address: {
      "@type": "PostalAddress",
      streetAddress: "33 E 7th St",
      addressLocality: "New York",
      addressRegion: "NY",
      postalCode: "10003",
      addressCountry: "US",
    },
    telephone: "+1-212-555-0123",
    servesCuisine: "Ukrainian",
    priceRange: "$10-20",
    url: "https://streecha.example.com",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Friday", "Saturday"],
        opens: "12:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "12:00",
        closes: "18:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: SITE.rating,
      reviewCount: SITE.reviewCount,
    },
    sameAs: [SITE.social.instagram, SITE.social.facebook],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
