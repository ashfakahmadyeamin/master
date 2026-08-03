// Content version service — records and retrieves edit history for undo.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdminClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type ContentVersion = {
  id: string;
  tableName: string;
  recordId: string;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  editedBy: string | null;
  createdAt: string;
};

export async function recordVersion(data: {
  tableName: string;
  recordId: string;
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
  editedBy?: string;
}): Promise<void> {
  const client = getAdminClient();
  const id = `${data.tableName}_${data.recordId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await client.from("content_versions").insert({
    id,
    "tableName": data.tableName,
    "recordId": data.recordId,
    "fieldName": data.fieldName ?? null,
    "oldValue": data.oldValue ?? null,
    "newValue": data.newValue ?? null,
    "editedBy": data.editedBy ?? null,
  });
}

export async function getVersions(tableName?: string, recordId?: string): Promise<ContentVersion[]> {
  const client = getAdminClient();
  let query = client
    .from("content_versions")
    .select("*")
    .order("createdAt", { ascending: false })
    .limit(50);

  if (tableName) query = query.eq("tableName", tableName);
  if (recordId) query = query.eq("recordId", recordId);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as ContentVersion[];
}
