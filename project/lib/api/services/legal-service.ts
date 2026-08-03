// Legal pages service — CRUD for editable legal content.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdminClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type LegalPage = {
  slug: string;
  title: string;
  content: string;
  lastUpdated: string;
};

export async function getLegalPage(slug: string): Promise<LegalPage | null> {
  const client = getAdminClient();
  const { data, error } = await client
    .from("legal_pages")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as LegalPage;
}

export async function getAllLegalPages(): Promise<LegalPage[]> {
  const client = getAdminClient();
  const { data, error } = await client
    .from("legal_pages")
    .select("*")
    .order("title", { ascending: true });

  if (error || !data) return [];
  return data as LegalPage[];
}

export async function updateLegalPage(slug: string, title: string, content: string): Promise<LegalPage | null> {
  const client = getAdminClient();
  const { data, error } = await client
    .from("legal_pages")
    .update({ title, content, lastUpdated: new Date().toISOString() })
    .eq("slug", slug)
    .select("*")
    .single();

  if (error || !data) return null;
  return data as LegalPage;
}
