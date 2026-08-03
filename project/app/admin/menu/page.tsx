"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, UtensilsCrossed } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { AdminModal } from "@/components/admin/admin-modal";

type MenuItem = {
  id: string;
  name: string;
  nameUk: string | null;
  description: string | null;
  price: string;
  category: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
};

const CATEGORIES = ["soups", "varenyky", "mains", "combo", "desserts", "drinks"];

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({
    name: "", nameUk: "", description: "", price: "", category: "soups",
    available: true, featured: false, sortOrder: 0,
  });

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch("/api/menu?available=false");
      const data = await res.json();
      setItems(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openCreate = () => {
    setEditingItem(null);
    setForm({ name: "", nameUk: "", description: "", price: "", category: "soups", available: true, featured: false, sortOrder: 0 });
    setModalOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setForm({
      name: item.name, nameUk: item.nameUk ?? "", description: item.description ?? "",
      price: item.price, category: item.category, available: item.available,
      featured: item.featured, sortOrder: item.sortOrder,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingItem ? `/api/menu?id=${editingItem.id}` : "/api/menu";
    const method = editingItem ? "PATCH" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setModalOpen(false);
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this menu item?")) return;
    await fetch(`/api/menu?id=${id}`, { method: "DELETE" });
    fetchItems();
  };

  const toggleAvailable = async (item: MenuItem) => {
    await fetch(`/api/menu?id=${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    fetchItems();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Menu Items</h1>
          <p className="mt-1 text-sm text-muted-foreground">{items.length} items total</p>
        </div>
        <button onClick={openCreate} className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
          { key: "price", label: "Price" },
          { key: "available", label: "Available" },
          { key: "featured", label: "Featured" },
          { key: "actions", label: "Actions" },
        ]}
        rows={items.map((item) => ({
          name: (
            <div>
              <span className="font-medium text-foreground">{item.name}</span>
              {item.nameUk && <p className="font-mono text-xs text-muted-foreground">{item.nameUk}</p>}
            </div>
          ),
          category: <span className="text-sm text-muted-foreground">{item.category}</span>,
          price: <span className="font-mono text-sm text-secondary">{item.price}</span>,
          available: (
            <button onClick={() => toggleAvailable(item)}
              className={"inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium " +
                (item.available ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground")}>
              {item.available ? "Yes" : "No"}
            </button>
          ),
          featured: item.featured ? <span className="text-secondary">★</span> : <span className="text-muted-foreground">—</span>,
          actions: (
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(item)} className="text-muted-foreground hover:text-secondary">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(item.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ),
        }))}
        emptyMessage="No menu items yet"
      />

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? "Edit Menu Item" : "Add Menu Item"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none"
              required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Ukrainian Name</label>
            <input value={form.nameUk} onChange={(e) => setForm({ ...form, nameUk: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-secondary focus:outline-none" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Price</label>
              <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none"
                placeholder="$10" required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })}
                className="h-4 w-4 rounded border-border" />
              Available
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 rounded border-border" />
              Featured
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Sort Order</label>
            <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="btn-base border border-border text-muted-foreground hover:bg-muted h-10 px-4 text-sm rounded-md">
              Cancel
            </button>
            <button type="submit"
              className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
              {editingItem ? "Save Changes" : "Create Item"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
