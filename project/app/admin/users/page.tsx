"use client";

import { useEffect, useState, useCallback } from "react";
import { Trash2, Shield } from "lucide-react";
import { DataTable } from "@/components/admin/data-table";

type User = {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  twoFactorEnabled: boolean;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data.data ?? []);
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateRole = async (id: string, role: string) => {
    const res = await fetch(`/api/users?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) fetchUsers();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    await fetch(`/api/users?id=${id}`, { method: "DELETE" });
    fetchUsers();
  };

  if (loading) {
    return <div className="flex justify-center py-24"><div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">{users.length} users</p>
      </div>

      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "role", label: "Role" },
          { key: "2fa", label: "2FA" },
          { key: "date", label: "Joined" },
          { key: "actions", label: "Actions" },
        ]}
        rows={users.map((user) => ({
          name: <span className="font-medium text-foreground">{user.name ?? "—"}</span>,
          email: <span className="text-sm text-muted-foreground">{user.email ?? "—"}</span>,
          role: (
            <select
              value={user.role}
              onChange={(e) => updateRole(user.id, e.target.value)}
              className="h-8 rounded-md border border-border bg-background px-2 text-xs focus:border-secondary focus:outline-none"
            >
              <option value="customer">Customer</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          ),
          "2fa": user.twoFactorEnabled ? <Shield className="h-4 w-4 text-green-600" /> : <span className="text-muted-foreground">—</span>,
          date: <span className="text-xs text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</span>,
          actions: (
            <button onClick={() => handleDelete(user.id)} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          ),
        }))}
        emptyMessage="No users yet"
      />
    </div>
  );
}
