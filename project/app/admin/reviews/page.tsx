"use client";

import { useEffect, useState, useCallback } from "react";
import { Check, X, Star } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  source: string;
  approved: boolean;
  createdAt: string;
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch("/api/reviews?all=true");
      const data = await res.json();
      setReviews(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const toggleApproval = async (id: string, approved: boolean) => {
    await fetch(`/api/reviews?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved }),
    });
    fetchReviews();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    await fetch(`/api/reviews?id=${id}`, { method: "DELETE" });
    fetchReviews();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  const pending = reviews.filter((r) => !r.approved);
  const approved = reviews.filter((r) => r.approved);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">Reviews</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pending.length} pending · {approved.length} approved · {reviews.length} total
        </p>
      </div>

      {pending.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-primary">Pending Approval</h2>
          <div className="space-y-3">
            {pending.map((review) => (
              <div key={review.id} className="rounded-lg border border-amber-300/40 bg-amber-50/50 p-4 dark:bg-amber-900/10">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{review.name}</span>
                      <div className="flex">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-secondary text-secondary" />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{review.source}</span>
                    </div>
                    <p className="mt-2 text-sm text-foreground/80">{review.comment}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleApproval(review.id, true)}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-green-600 text-white hover:bg-green-700">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(review.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold text-primary">Approved Reviews</h2>
        <DataTable
          columns={[
            { key: "name", label: "Name" },
            { key: "rating", label: "Rating" },
            { key: "comment", label: "Comment" },
            { key: "source", label: "Source" },
            { key: "date", label: "Date" },
            { key: "actions", label: "Actions" },
          ]}
          rows={approved.map((review) => ({
            name: <span className="font-medium text-foreground">{review.name}</span>,
            rating: (
              <div className="flex">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-secondary text-secondary" />
                ))}
              </div>
            ),
            comment: <span className="text-sm text-foreground/80 line-clamp-2">{review.comment}</span>,
            source: <span className="font-mono text-xs text-muted-foreground">{review.source}</span>,
            date: <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>,
            actions: (
              <div className="flex items-center gap-2">
                <button onClick={() => toggleApproval(review.id, false)}
                  className="text-xs text-muted-foreground hover:text-amber-600">
                  Unpublish
                </button>
                <button onClick={() => handleDelete(review.id)}
                  className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ),
          }))}
          emptyMessage="No approved reviews"
        />
      </div>
    </div>
  );
}
