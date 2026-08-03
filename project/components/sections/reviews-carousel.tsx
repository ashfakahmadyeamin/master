"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  source: string;
  createdAt: string;
};

export function ReviewsCarousel() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReviews() {
      try {
        const res = await fetch("/api/reviews");
        const data = await res.json();
        setReviews(data.data ?? []);
      } catch {
        // Silent
      } finally {
        setLoading(false);
      }
    }
    fetchReviews();
  }, []);

  useEffect(() => {
    if (reviews.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (reviews.length === 0) return null;

  const review = reviews[current];

  return (
    <div className="relative mx-auto max-w-2xl">
      <div className="overflow-hidden rounded-lg border border-border/40 bg-card p-8 shadow-premium">
        <AnimatePresence mode="wait">
          <motion.div
            key={review.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-4 flex justify-center gap-1">
              {Array.from({ length: review.rating }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-secondary text-secondary" />
              ))}
            </div>
            <blockquote className="text-center text-lg text-foreground/80">
              &ldquo;{review.comment}&rdquo;
            </blockquote>
            <p className="mt-4 text-center font-mono text-sm text-secondary">
              — {review.name}
            </p>
            {review.source === "google" && (
              <p className="mt-1 text-center text-xs text-muted-foreground">
                Verified Google Review
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {reviews.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            onClick={() => setCurrent((prev) => (prev - 1 + reviews.length) % reviews.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-secondary hover:text-secondary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1.5">
            {reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={
                  "h-1.5 rounded-full transition-all " +
                  (i === current ? "w-6 bg-secondary" : "w-1.5 bg-border")
                }
              />
            ))}
          </div>
          <button
            onClick={() => setCurrent((prev) => (prev + 1) % reviews.length)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-secondary hover:text-secondary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
