"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";
import { AdminModal } from "@/components/admin/admin-modal";

type Location = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string | null;
  email: string | null;
  isPrimary: boolean;
};

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState<Location | null>(null);
  const [form, setForm] = useState({
    name: "", address: "", city: "", state: "", zipCode: "",
    phone: "", email: "", isPrimary: false,
  });

  const fetchLocations = useCallback(async () => {
    try {
      const res = await fetch("/api/locations");
      const data = await res.json();
      setLocations(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLocations(); }, [fetchLocations]);

  const openCreate = () => {
    setEditingLoc(null);
    setForm({ name: "", address: "", city: "", state: "", zipCode: "", phone: "", email: "", isPrimary: false });
    setModalOpen(true);
  };

  const openEdit = (loc: Location) => {
    setEditingLoc(loc);
    setForm({
      name: loc.name, address: loc.address, city: loc.city, state: loc.state,
      zipCode: loc.zipCode, phone: loc.phone ?? "", email: loc.email ?? "", isPrimary: loc.isPrimary,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name, address: form.address, city: form.city, state: form.state,
      zipCode: form.zipCode, phone: form.phone || undefined, email: form.email || undefined,
      isPrimary: form.isPrimary,
    };
    const url = editingLoc ? `/api/locations?id=${editingLoc.id}` : "/api/locations";
    const method = editingLoc ? "PATCH" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setModalOpen(false);
    fetchLocations();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this location?")) return;
    await fetch(`/api/locations?id=${id}`, { method: "DELETE" });
    fetchLocations();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Locations</h1>
          <p className="mt-1 text-sm text-muted-foreground">{locations.length} locations</p>
        </div>
        <button onClick={openCreate} className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
          <Plus className="h-4 w-4" /> Add Location
        </button>
      </div>

      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "address", label: "Address" },
          { key: "contact", label: "Contact" },
          { key: "primary", label: "Primary" },
          { key: "actions", label: "Actions" },
        ]}
        rows={locations.map((loc) => ({
          name: <span className="font-medium text-foreground">{loc.name}</span>,
          address: <span className="text-sm text-muted-foreground">{loc.address}, {loc.city}, {loc.state} {loc.zipCode}</span>,
          contact: (
            <div className="text-xs text-muted-foreground">
              {loc.phone && <p>{loc.phone}</p>}
              {loc.email && <p>{loc.email}</p>}
            </div>
          ),
          primary: loc.isPrimary ? <span className="inline-flex rounded-full bg-secondary/20 px-2.5 py-0.5 text-xs font-medium text-secondary">Yes</span> : <span className="text-muted-foreground">—</span>,
          actions: (
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(loc)} className="text-muted-foreground hover:text-secondary">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(loc.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ),
        }))}
        emptyMessage="No locations yet"
      />

      <AdminModal open={modalOpen} onClose={() => setModalOpen(false)} title={editingLoc ? "Edit Location" : "Add Location"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">City</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">State</label>
              <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Zip</label>
              <input value={form.zipCode} onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isPrimary} onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
              className="h-4 w-4 rounded border-border" />
            Primary Location
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)}
              className="btn-base border border-border text-muted-foreground hover:bg-muted h-10 px-4 text-sm rounded-md">
              Cancel
            </button>
            <button type="submit"
              className="btn-base bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 text-sm rounded-md">
              {editingLoc ? "Save Changes" : "Add Location"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
