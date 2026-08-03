"use client";

import { useEffect, useState, useCallback } from "react";
import { Save, FileText, Clock } from "lucide-react";
import { motion } from "framer-motion";

type LegalPage = {
  slug: string;
  title: string;
  content: string;
  lastUpdated: string;
};

const SLUGS = [
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms-of-service", label: "Terms of Service" },
  { slug: "refund-policy", label: "Refund Policy" },
  { slug: "cookie-policy", label: "Cookie Policy" },
];

export default function AdminLegalPage() {
  const [pages, setPages] = useState<LegalPage[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("privacy-policy");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchPages = useCallback(async () => {
    try {
      const res = await fetch("/api/legal");
      const data = await res.json();
      const allPages = data.data ?? [];
      setPages(allPages);
      const current = allPages.find((p: LegalPage) => p.slug === selectedSlug);
      if (current) {
        setTitle(current.title);
        setContent(current.content);
      }
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  }, [selectedSlug]);

  useEffect(() => { fetchPages(); }, [fetchPages]);

  const selectPage = (slug: string) => {
    setSelectedSlug(slug);
    const page = pages.find((p) => p.slug === slug);
    if (page) {
      setTitle(page.title);
      setContent(page.content);
    }
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/legal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: selectedSlug, title, content }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      fetchPages();
    } catch {
      // Silent
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  const selectedPage = pages.find((p) => p.slug === selectedSlug);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">Legal Pages</h1>
        <p className="mt-1 text-sm text-muted-foreground">Edit your site&apos;s legal content</p>
      </div>

      {/* Page selector */}
      <div className="flex flex-wrap gap-2">
        {SLUGS.map(({ slug, label }) => (
          <button
            key={slug}
            onClick={() => selectPage(slug)}
            className={
              "flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all " +
              (selectedSlug === slug
                ? "border-secondary bg-secondary/10 text-secondary"
                : "border-border text-muted-foreground hover:border-secondary/40 hover:text-foreground")
            }
          >
            <FileText className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Editor */}
      <motion.div
        key={selectedSlug}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-lg border border-border bg-card p-6 shadow-premium"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-medium focus:border-secondary focus:outline-none"
            />
            {selectedPage && (
              <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                Last updated: {new Date(selectedPage.lastUpdated).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Content (Markdown)</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm focus:border-secondary focus:outline-none"
            rows={20}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 text-sm rounded-md"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
