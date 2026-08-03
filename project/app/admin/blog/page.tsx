"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, FileText } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { AdminModal } from "@/components/admin/admin-modal";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  published: boolean;
  publishedAt: string | null;
  tags: string[];
  createdAt: string;
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [form, setForm] = useState({
    title: "", slug: "", excerpt: "", content: "", published: false, tags: "",
  });

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/blog?all=true");
      const data = await res.json();
      setPosts(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const openCreate = () => {
    setEditingPost(null);
    setForm({ title: "", slug: "", excerpt: "", content: "", published: false, tags: "" });
    setModalOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingPost(post);
    setForm({
      title: post.title, slug: post.slug, excerpt: post.excerpt ?? "",
      content: post.content, published: post.published, tags: post.tags.join(", "),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt || undefined,
      content: form.content,
      published: form.published,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    const url = editingPost ? `/api/blog?slug=${editingPost.slug}` : "/api/blog";
    const method = editingPost ? "PATCH" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setModalOpen(false);
    fetchPosts();
  };

  const handleDelete = async (slug: string) => {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/blog?slug=${slug}`, { method: "DELETE" });
    fetchPosts();
  };

  const togglePublish = async (post: BlogPost) => {
    await fetch(`/api/blog?slug=${post.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !post.published }),
    });
    fetchPosts();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Blog Posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">{posts.length} posts</p>
        </div>
        <button onClick={openCreate} className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
          <Plus className="h-4 w-4" /> New Post
        </button>
      </div>

      <DataTable
        columns={[
          { key: "title", label: "Title" },
          { key: "slug", label: "Slug" },
          { key: "status", label: "Status" },
          { key: "tags", label: "Tags" },
          { key: "date", label: "Date" },
          { key: "actions", label: "Actions" },
        ]}
        rows={posts.map((post) => ({
          title: (
            <div>
              <span className="font-medium text-foreground">{post.title}</span>
              {post.excerpt && <p className="text-xs text-muted-foreground line-clamp-1">{post.excerpt}</p>}
            </div>
          ),
          slug: <span className="font-mono text-xs text-muted-foreground">{post.slug}</span>,
          status: (
            <button onClick={() => togglePublish(post)}
              className={"inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium " +
                (post.published ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground")}>
              {post.published ? "Published" : "Draft"}
            </button>
          ),
          tags: <div className="flex flex-wrap gap-1">{post.tags.map((t) => <span key={t} className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{t}</span>)}</div>,
          date: <span className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</span>,
          actions: (
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(post)} className="text-muted-foreground hover:text-secondary">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(post.slug)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ),
        }))}
        emptyMessage="No blog posts yet"
      />

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title={editingPost ? "Edit Post" : "New Post"} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Slug</label>
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono focus:border-secondary focus:outline-none" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Excerpt</label>
            <input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Content</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-secondary focus:outline-none" rows={8} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Tags (comma-separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none"
              placeholder="story, community" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="h-4 w-4 rounded border-border" />
            Published
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="btn-base border border-border text-muted-foreground hover:bg-muted h-10 px-4 text-sm rounded-md">
              Cancel
            </button>
            <button type="submit"
              className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
              {editingPost ? "Save Changes" : "Create Post"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
